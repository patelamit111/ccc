import React, { useState, useEffect, useRef } from 'react';
import useAuthStore from '../stores/useAuthStore';
import { Search, Filter, X, Check, ChevronRight, Calendar, DollarSign, Gift, Shield, Plane, Plus, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';
import AddCardModal from './AddCardModal';

const MyWallet = () => {
  const [userCards, setUserCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showAddCard, setShowAddCard] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardBenefits, setCardBenefits] = useState([]);
  const [userBenefits, setUserBenefits] = useState([]);
  const [reminderSettings, setReminderSettings] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const cardRefs = useRef([]);
  const [stats, setStats] = useState({
    totalCards: 0,
    totalValue: 0,
    upcomingFees: 0,
    unusedBenefits: 0,
    totalAnnualFees: 0
  });
  const { user, checkAuth } = useAuthStore();

  useEffect(() => {
    (async () => {
      if (!user) await checkAuth();
      fetchUserCards();
    })();
  }, [user]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fetchUserCards = async () => {
    try {
      const uid = user?.id || 1; // fallback to demo user if not logged in
      const response = await fetch(`/api/users/${uid}/cards`);
      const data = await response.json();
      setUserCards(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error fetching cards:', error);
    }
  };

  const calculateStats = (cards) => {
    const totalCards = cards.length;
    const totalAnnualFees = cards.reduce((sum, uc) => sum + (uc.card.annualFee || 0), 0);

    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const upcomingFees = cards.filter(uc => {
      if (!uc.annualFeeDate) return false;
      const feeDate = new Date(uc.annualFeeDate);
      return feeDate >= now && feeDate <= thirtyDays;
    }).length;

    setStats({
      totalCards,
      totalValue: totalCards * 500,
      upcomingFees,
      unusedBenefits: 12,
      totalAnnualFees
    });
  };

  const fetchCardBenefits = async (cardId) => {
    try {
      const response = await fetch(`/api/cards/${cardId}/benefits`);
      const benefits = await response.json();
      setCardBenefits(benefits);

      const userCard = userCards.find(uc => uc.card.id === cardId);
      if (userCard) {
        const userBenefitsResponse = await fetch(`/api/user-cards/${userCard.id}/benefits`);
        const userBenefitsData = await userBenefitsResponse.json();
        setUserBenefits(userBenefitsData);

        // Load reminder settings
        const settingsRes = await fetch(`/api/user-card-settings/${userCard.id}`);
        if (settingsRes.ok) {
          const s = await settingsRes.json();
          setReminderSettings({
            emailOptIn: s.emailOptIn,
            reminderOn: s.reminderOn,
            perBenefitToggles: s.perBenefitToggles || {}
          });
        } else {
          setReminderSettings(null);
        }
      }
    } catch (error) {
      console.error('Error fetching benefits:', error);
    }
  };

  const handleCardClick = (userCard) => {
    setSelectedCard(userCard);
    fetchCardBenefits(userCard.card.id);
    setShowCardModal(true);
  };

  const toggleReminderForBenefit = async (benefitId, enabled) => {
    if (!selectedCard) return;
    try {
      const current = reminderSettings?.perBenefitToggles || {};
      const updated = { ...current, [benefitId]: enabled };
      const res = await fetch(`/api/user-card-settings/${selectedCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ perBenefitToggles: updated })
      });
      if (res.ok) {
        const data = await res.json();
        setReminderSettings({
          emailOptIn: data.emailOptIn,
          reminderOn: data.reminderOn,
          perBenefitToggles: data.perBenefitToggles || {}
        });
      }
    } catch (e) {
      console.error('Failed to update reminder toggle', e);
    }
  };

  const toggleCardReminders = async (enabled) => {
    if (!selectedCard) return;
    try {
      const res = await fetch(`/api/user-card-settings/${selectedCard.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminderOn: enabled })
      });
      if (res.ok) {
        const data = await res.json();
        setReminderSettings({
          emailOptIn: data.emailOptIn,
          reminderOn: data.reminderOn,
          perBenefitToggles: data.perBenefitToggles || {}
        });
      }
    } catch (e) {
      console.error('Failed to update card reminder setting', e);
    }
  };

  const toggleBenefitUsage = async (benefitId) => {
    if (!selectedCard) return;

    try {
      const existingBenefit = userBenefits.find(ub => ub.cardBenefitId === benefitId);

      if (existingBenefit) {
        await fetch(`/api/user-benefits/${existingBenefit.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isUsed: !existingBenefit.isUsed })
        });
      } else {
        await fetch('/api/user-benefits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userCardId: selectedCard.id,
            cardBenefitId: benefitId,
            isUsed: true
          })
        });
      }

      fetchCardBenefits(selectedCard.card.id);
    } catch (error) {
      console.error('Error toggling benefit:', error);
    }
  };

  const handleCardMouseMove = (e, index) => {
    const card = cardRefs.current[index];
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;

    card.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${y}deg) scale(1.05)`;
  };

  const handleCardMouseLeave = (index) => {
    const card = cardRefs.current[index];
    if (card) {
      card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) scale(1)';
    }
  };

  const filteredCards = userCards.filter(uc => {
    const matchesSearch = uc.card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          uc.card.issuer.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterCategory === 'all') return matchesSearch;
    if (filterCategory === 'premium') return matchesSearch && uc.card.annualFee > 400;
    if (filterCategory === 'no-fee') return matchesSearch && uc.card.annualFee === 0;
    if (filterCategory === 'travel') return matchesSearch &&
      (uc.card.name.toLowerCase().includes('travel') ||
       uc.card.name.toLowerCase().includes('venture') ||
       uc.card.name.toLowerCase().includes('sapphire'));
    if (filterCategory === 'cashback') return matchesSearch &&
      (uc.card.name.toLowerCase().includes('cash') ||
       uc.card.name.toLowerCase().includes('freedom'));

    return matchesSearch;
  });

  const categoryIcons = {
    'Travel Perks': <Plane className="w-4 h-4" />,
    'Credits & Rebates': <Gift className="w-4 h-4" />,
    'Protections & Insurance': <Shield className="w-4 h-4" />,
    'Rewards & Earnings': <DollarSign className="w-4 h-4" />
  };

  return (
    <div className="min-h-screen bg-[#fcfbfa] flex">
      {/* Main Content */}
      <div className="flex-1 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              My Wallet
            </span>
          </h1>
          <p className="text-gray-600">Track every benefit, maximize every card</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex-1 min-w-[300px] relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search cards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 rainbow-shadow-sm transition-all"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {['all', 'premium', 'no-fee', 'travel', 'cashback'].map(filter => (
              <button
                key={filter}
                onClick={() => setFilterCategory(filter)}
                className={`px-5 py-3.5 rounded-2xl font-medium transition-all ${
                  filterCategory === filter
                    ? 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rainbow-shadow-lg scale-105'
                    : 'bg-white/80 backdrop-blur-xl text-gray-700 hover:bg-white hover:scale-105 border border-white/50'
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddCard(true)}
            className="px-6 py-3.5 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-2xl font-medium hover:scale-105 transition-all rainbow-shadow-lg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Card
          </button>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCards.map((userCard, index) => (
            <div
              key={userCard.id}
              ref={el => cardRefs.current[index] = el}
              onClick={() => handleCardClick(userCard)}
              onMouseMove={(e) => handleCardMouseMove(e, index)}
              onMouseLeave={() => handleCardMouseLeave(index)}
              className="relative cursor-pointer transition-all duration-300"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Rainbow glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-pink-500/30 rounded-3xl blur-2xl opacity-0 hover:opacity-100 transition-opacity duration-500" />

              <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/50 rainbow-shadow-lg hover:rainbow-shadow-xl">
                {/* Card Image */}
                <div className="h-48 relative overflow-hidden"
                  style={{
                    background: userCard.card.cardImageUrl
                      ? `url(${userCard.card.cardImageUrl}) center/cover`
                      : `linear-gradient(135deg,
                        ${userCard.card.issuer.includes('Chase') ? '#1e3c72, #2a5298' :
                          userCard.card.issuer.includes('American Express') ? '#006FCF, #00A4E0' :
                          userCard.card.issuer.includes('Capital One') ? '#D32F2F, #B71C1C' :
                          userCard.card.issuer.includes('Citi') ? '#0088CC, #005999' :
                          '#6B46C1, #9333EA'})`
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="text-xs opacity-90 font-medium mb-1">{userCard.card.issuer}</div>
                    <div className="text-xl font-bold">{userCard.card.name}</div>
                  </div>
                  {userCard.notes && (
                    <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-medium">
                      {userCard.notes}
                    </div>
                  )}
                </div>

                {/* Card Info */}
                <div className="p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Annual Fee</span>
                    <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {userCard.card.annualFee === 0 ? 'No Fee' : `$${userCard.card.annualFee}`}
                    </span>
                  </div>

                  {userCard.card.annualFee > 0 && userCard.annualFeeDate && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Next Fee</span>
                      <span className="text-sm font-semibold text-gray-800">
                        {new Date(userCard.annualFeeDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-700">View Benefits</span>
                      <ChevronRight className="w-5 h-5 text-purple-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Add Card Placeholder */}
          <div
            onClick={() => setShowAddCard(true)}
            className="relative cursor-pointer group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative h-full min-h-[350px] bg-white/50 backdrop-blur-xl rounded-3xl border-2 border-dashed border-gray-300 hover:border-purple-500 transition-all flex flex-col items-center justify-center gap-4 group-hover:scale-105 duration-300">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center rainbow-shadow">
                <Plus className="w-8 h-8 text-white" />
              </div>
              <p className="text-gray-600 font-medium">Add New Card</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Sidebar */}
      <div className="w-96 bg-white/80 backdrop-blur-xl border-l border-white/50 p-8">
        <h2 className="text-2xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Wallet Stats
        </h2>

        <div className="space-y-4">
          {/* Total Cards */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl p-5 border border-white/50 rainbow-shadow-sm hover:rainbow-shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600 font-medium">Total Cards</span>
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {stats.totalCards}
              </div>
            </div>
          </div>

          {/* Annual Fees */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl p-5 border border-white/50 rainbow-shadow-sm hover:rainbow-shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600 font-medium">Total Annual Fees</span>
                <div className="w-10 h-10 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                ${stats.totalAnnualFees}
              </div>
            </div>
          </div>

          {/* Upcoming Fees */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl p-5 border border-white/50 rainbow-shadow-sm hover:rainbow-shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600 font-medium">Upcoming Fees</span>
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                {stats.upcomingFees}
              </div>
              <p className="text-xs text-gray-500 mt-2">Next 30 days</p>
            </div>
          </div>

          {/* Estimated Value */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl p-5 border border-white/50 rainbow-shadow-sm hover:rainbow-shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-600 font-medium">Est. Value</span>
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                ${stats.totalValue}
              </div>
              <p className="text-xs text-gray-500 mt-2">From benefits</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-10">
          <h3 className="text-sm font-bold text-gray-600 mb-4 uppercase tracking-wider">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { icon: '📊', label: 'View Reports' },
              { icon: '🔔', label: 'Set Reminders' },
              { icon: '📋', label: 'Export Data' },
              { icon: '🎯', label: 'Goals & Targets' }
            ].map((action, index) => (
              <button
                key={index}
                className="w-full text-left px-4 py-3.5 bg-white/70 backdrop-blur-xl rounded-xl hover:bg-white hover:scale-105 transition-all text-sm font-medium flex items-center gap-3 border border-white/50 group"
              >
                <span className="text-lg group-hover:scale-110 transition-transform">{action.icon}</span>
                <span className="text-gray-700">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Card Detail Modal */}
      {showCardModal && selectedCard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-2xl rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden rainbow-shadow-2xl border border-white/50">
            {/* Modal Header */}
            <div className="relative p-8 border-b border-gray-100 bg-gradient-to-br from-white to-gray-50">
              <button
                onClick={() => setShowCardModal(false)}
                className="absolute right-6 top-6 p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-6">
                <div className="w-40 h-24 rounded-2xl rainbow-shadow-lg"
                  style={{
                    background: selectedCard.card.cardImageUrl
                      ? `url(${selectedCard.card.cardImageUrl}) center/cover`
                      : `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
                  }}
                />
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {selectedCard.card.name}
                  </h2>
                  <p className="text-gray-600 font-medium mt-1">{selectedCard.card.issuer}</p>
                  {selectedCard.notes && (
                    <p className="text-sm text-gray-500 mt-2 bg-gray-100 px-3 py-1 rounded-full inline-block">
                      {selectedCard.notes}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-8 overflow-y-auto max-h-[60vh]">
              <h3 className="text-xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Card Benefits
              </h3>

              {reminderSettings && (
                <div className="mb-6 flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm text-gray-700">Reminders for this card</span>
                  <label className="inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={!!reminderSettings.reminderOn} onChange={(e) => toggleCardReminders(e.target.checked)} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-purple-600 transition-colors relative">
                      <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${reminderSettings.reminderOn ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </label>
                </div>
              )}

              {cardBenefits.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No benefits found for this card.</p>
              ) : (
                <div className="space-y-8">
                  {Object.entries(
                    cardBenefits.reduce((acc, benefit) => {
                      const category = benefit.subcategory.category.name;
                      if (!acc[category]) acc[category] = [];
                      acc[category].push(benefit);
                      return acc;
                    }, {})
                  ).map(([category, benefits]) => (
                    <div key={category}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-lg flex items-center justify-center">
                          {categoryIcons[category] || <DollarSign className="w-4 h-4 text-purple-600" />}
                        </div>
                        <h4 className="font-bold text-gray-800">{category}</h4>
                      </div>

                      <div className="space-y-2 ml-11">
                        {benefits.map((benefit) => {
                          const isUsed = userBenefits.some(
                            ub => ub.cardBenefitId === benefit.id && ub.isUsed
                          );
                          const reminderEnabled = reminderSettings?.perBenefitToggles?.[benefit.id] !== false;

                          return (
                            <div
                              key={benefit.id}
                              className="flex items-start gap-3 p-4 bg-gray-50/50 backdrop-blur-xl rounded-xl hover:bg-white transition-all border border-white/50 group"
                            >
                              <button
                                onClick={() => toggleBenefitUsage(benefit.id)}
                                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                  isUsed
                                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 border-green-500 scale-110'
                                    : 'border-gray-300 hover:border-purple-500 hover:scale-110'
                                }`}
                              >
                                {isUsed && <Check className="w-4 h-4 text-white" />}
                              </button>

                              <div className="flex-1">
                                <div className="font-semibold text-gray-800">
                                  {benefit.subcategory.name}
                                </div>
                                {benefit.benefitDetails && (
                                  <div className="text-sm text-gray-600 mt-1">
                                    {benefit.benefitDetails}
                                  </div>
                                )}
                              </div>
                              {reminderSettings && (
                                <div className="ml-auto flex items-center gap-2">
                                  <span className="text-xs text-gray-500">Reminder</span>
                                  <label className="inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" checked={!!reminderEnabled} onChange={(e) => toggleReminderForBenefit(benefit.id, e.target.checked)} />
                                    <div className="w-10 h-5 bg-gray-200 rounded-full peer-checked:bg-purple-600 transition-colors relative">
                                      <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${reminderEnabled ? 'translate-x-5' : ''}`}></div>
                                    </div>
                                  </label>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Card Modal */}
      {showAddCard && (
        <AddCardModal onClose={() => {
          setShowAddCard(false);
          fetchUserCards();
        }} />
      )}
    </div>
  );
};

export default MyWallet;
