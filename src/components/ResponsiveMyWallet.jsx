import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Search, X, Check, Calendar, CreditCard as CardIcon, DollarSign, Gift, Shield, Star, Filter, ChevronDown, Menu, Trash2, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../stores/useAuthStore';
import { useCardImage } from '../hooks/useCardImage';
import CardComponent from './CardComponent';

const ResponsiveMyWallet = () => {
  const navigate = useNavigate();
  const { user, getUserId, isAuthenticated, checkAuth } = useAuthStore();
  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterIssuer, setFilterIssuer] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [userBenefits, setUserBenefits] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    checkAuthAndFetch();
  }, []);

  const checkAuthAndFetch = async () => {
    if (!isAuthenticated()) {
      await checkAuth();
    }
    await fetchUserCards();
  };

  const fetchUserCards = async () => {
    try {
      setLoading(true);
      setError(null);

      // Temporarily bypass auth and use fixed user ID
      const userId = 2; // Using the demo user we created earlier

      const response = await fetch(`/api/users/${userId}/cards`, {
        credentials: 'include'
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('/auth');
          return;
        }
        throw new Error('Failed to fetch user cards');
      }

      const data = await response.json();
      setCards(data);

      // Initialize user benefits tracking
      const benefitsMap = {};
      data.forEach(userCard => {
        if (userCard.card && userCard.card.cardBenefits) {
          userCard.card.cardBenefits.forEach(benefit => {
            benefitsMap[benefit.id] = false;
          });
        }
      });
      setUserBenefits(benefitsMap);
    } catch (error) {
      console.error('Error fetching cards:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCard = async (userCardId, cardName) => {
    if (!window.confirm(`Are you sure you want to remove ${cardName} from your wallet?`)) {
      return;
    }

    try {
      setDeleteLoading(userCardId);
      const response = await fetch(`/api/user-cards/${userCardId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete card');
      }

      // Remove card from local state
      setCards(prev => prev.filter(userCard => userCard.id !== userCardId));
      setShowModal(false);
    } catch (error) {
      console.error('Error deleting card:', error);
      setError(error.message);
    } finally {
      setDeleteLoading(null);
    }
  };

  const toggleBenefit = (benefitId) => {
    setUserBenefits(prev => ({
      ...prev,
      [benefitId]: !prev[benefitId]
    }));
  };

  const filteredCards = cards.filter(userCard => {
    const card = userCard.card;
    if (!card) return false;

    const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          card.issuer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterIssuer === 'all' || card.issuer === filterIssuer;

    return matchesSearch && matchesFilter;
  });

  const uniqueIssuers = [...new Set(cards.map(uc => uc.card?.issuer).filter(Boolean))];

  // Calculate stats
  const totalCards = cards.length;
  const totalAnnualFees = cards.reduce((sum, uc) => sum + (uc.card?.annualFee || 0), 0);
  const totalBenefits = cards.reduce((sum, uc) => sum + (uc.card?.cardBenefits?.length || 0), 0);
  const usedBenefits = Object.values(userBenefits).filter(Boolean).length;

  const openCardModal = (userCard) => {
    setSelectedCard(userCard);
    setShowModal(true);
  };

  const CardModal = () => {
    if (!selectedCard || !selectedCard.card) return null;
    const card = selectedCard.card;

    // Group benefits by category
    const benefitsByCategory = {};
    card.cardBenefits?.forEach(benefit => {
      const categoryName = benefit.subcategory?.category?.name || 'Other';
      if (!benefitsByCategory[categoryName]) {
        benefitsByCategory[categoryName] = [];
      }
      benefitsByCategory[categoryName].push(benefit);
    });

    return (
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header with Card */}
              <div className="relative">
                <div className="aspect-[1.586/1] relative overflow-hidden"
                     style={{
                       background: card.cardImageUrl
                         ? `url(${card.cardImageUrl}) center/cover`
                         : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                     }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <button
                    onClick={() => setShowModal(false)}
                    className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-6 left-6 text-white">
                    <div className="text-sm opacity-90 mb-1">{card.issuer}</div>
                    <div className="text-3xl font-bold mb-2">{card.name}</div>
                    <div className="flex gap-4 text-sm">
                      <span>Annual Fee: ${card.annualFee}</span>
                      {selectedCard.notes && <span>• {selectedCard.notes}</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 max-h-[50vh] overflow-y-auto">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Card Benefits</h3>

                {Object.entries(benefitsByCategory).map(([category, benefits]) => (
                  <div key={category} className="mb-6">
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">{category}</h4>
                    <div className="space-y-2">
                      {benefits.map(benefit => {
                        // Only benefits with frequency (usable benefits) are clickable
                        const isUsable = benefit.frequency && benefit.frequency !== 'None';

                        return (
                          <div
                            key={benefit.id}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
                              isUsable ? 'hover:bg-gray-50 cursor-pointer' : 'opacity-75'
                            }`}
                            onClick={() => isUsable && toggleBenefit(benefit.id)}
                          >
                            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                              isUsable
                                ? userBenefits[benefit.id]
                                  ? 'bg-green-500 border-green-500'
                                  : 'border-gray-300'
                                : 'border-gray-200 bg-gray-100'
                            }`}>
                              {isUsable && userBenefits[benefit.id] && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <div className="flex-1">
                              <p className={`${isUsable ? 'text-gray-900' : 'text-gray-600'}`}>
                                {benefit.benefitDetails}
                              </p>
                              <div className="flex gap-3 text-sm mt-1">
                                {benefit.valueAmount && (
                                  <span className="text-gray-500">Value: ${benefit.valueAmount}</span>
                                )}
                                {benefit.frequency && benefit.frequency !== 'None' && (
                                  <span className="text-blue-600">{benefit.frequency}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  // Show loading spinner if still loading
  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcfbfa] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-gray-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your wallet...</p>
        </div>
      </div>
    );
  }

  // Show error message if there's an error
  if (error) {
    return (
      <div className="min-h-screen bg-[#fcfbfa] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchUserCards();
            }}
            className="px-6 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfbfa]">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900">My Wallet</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowStats(!showStats)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronDown className={`w-5 h-5 transition-transform ${showStats ? 'rotate-180' : ''}`} />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Stats Dropdown */}
        {showStats && (
          <div className="px-4 py-3 bg-white border-t border-gray-100">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="text-2xl font-bold text-gray-900">{totalCards}</div>
                <div className="text-xs text-gray-600">Total Cards</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="text-2xl font-bold text-gray-900">${totalAnnualFees}</div>
                <div className="text-xs text-gray-600">Annual Fees</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="text-2xl font-bold text-gray-900">{totalBenefits}</div>
                <div className="text-xs text-gray-600">Total Benefits</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <div className="text-2xl font-bold text-gray-900">{usedBenefits}</div>
                <div className="text-xs text-gray-600">Used Benefits</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-8">
          {/* Desktop Header */}
          <div className="hidden lg:flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-3xl font-bold text-gray-900">My Wallet</h1>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search cards..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-transparent transition-all"
              />
            </div>

            {/* Filter Bar */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl flex items-center gap-2 hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                <Filter className="w-4 h-4" />
                Filters
              </button>

              {showFilters && (
                <>
                  <select
                    value={filterIssuer}
                    onChange={(e) => setFilterIssuer(e.target.value)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <option value="all">All Issuers</option>
                    {uniqueIssuers.map(issuer => (
                      <option key={issuer} value={issuer}>{issuer}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
            {filteredCards.map((userCard) => (
              <CardComponent
                key={userCard.id}
                userCard={userCard}
                onClick={openCardModal}
                onDelete={handleDeleteCard}
                deleteLoading={deleteLoading}
              />
            ))}

            {/* Add Card Button */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="aspect-[1.586/1] border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center cursor-pointer hover:border-gray-400 hover:bg-white/50 transition-all group"
              onClick={() => navigate('/add-card')}
            >
              <div className="text-center">
                <Plus className="w-12 h-12 text-gray-400 mx-auto mb-2 group-hover:text-gray-600 transition-colors" />
                <span className="text-gray-600 font-medium">Add Card</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Desktop Stats Sidebar */}
        <div className="hidden lg:block w-80 bg-white border-l border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Wallet Stats</h2>

          <div className="space-y-4">
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                     style={{
                       background: 'linear-gradient(135deg, #ff8041 0%, #f54f4f 100%)',
                     }}>
                  <CardIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{totalCards}</div>
                  <div className="text-sm text-gray-600">Total Cards</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                     style={{
                       background: 'linear-gradient(135deg, #edc74a 0%, #ff8041 100%)',
                     }}>
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">${totalAnnualFees}</div>
                  <div className="text-sm text-gray-600">Total Annual Fees</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                     style={{
                       background: 'linear-gradient(135deg, #2e2af6 0%, #667eea 100%)',
                     }}>
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{totalBenefits}</div>
                  <div className="text-sm text-gray-600">Total Benefits</div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                     style={{
                       background: 'linear-gradient(135deg, #667eea 0%, #f54f4f 100%)',
                     }}>
                  <Check className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{usedBenefits}</div>
                  <div className="text-sm text-gray-600">Used Benefits</div>
                </div>
              </div>
            </div>

            {/* Average Value per Card */}
            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 mb-2">Average Annual Fee</div>
              <div className="text-2xl font-bold text-gray-900">
                ${totalCards > 0 ? Math.round(totalAnnualFees / totalCards) : 0}
              </div>
            </div>

            {/* Benefit Usage Rate */}
            <div>
              <div className="text-sm text-gray-600 mb-2">Benefit Usage Rate</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${totalBenefits > 0 ? (usedBenefits / totalBenefits) * 100 : 0}%`,
                      background: 'linear-gradient(90deg, #ff8041 0%, #2e2af6 100%)'
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {totalBenefits > 0 ? Math.round((usedBenefits / totalBenefits) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors text-sm font-medium">
                View All Benefits
              </button>
              <button className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                Annual Fee Calendar
              </button>
              <button className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                Benefit Tracker
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card Detail Modal */}
      <CardModal />
    </div>
  );
};

export default ResponsiveMyWallet;