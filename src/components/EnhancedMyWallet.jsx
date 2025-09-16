import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  CreditCard as CardIcon,
  Star,
  GitCompare,
  DollarSign,
  TrendingUp,
  Award,
  Calculator,
  ExternalLink,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../stores/useAuthStore';
import CompactCreditCard from './CompactCreditCard';
import CardComparison from './CardComparison';
import ROICalculator from './ROICalculator';

const viewTabs = [
  { id: 'myCards', label: 'My Cards', icon: CardIcon },
  { id: 'browse', label: 'Browse', icon: Search },
  { id: 'recommendations', label: 'Suggested', icon: Star },
];

const EnhancedMyWallet = () => {
  const navigate = useNavigate();
  const { getUserId, isAuthenticated, checkAuth } = useAuthStore();

  const [userCards, setUserCards] = useState([]);
  const [allCards, setAllCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterIssuer, setFilterIssuer] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showROICalculator, setShowROICalculator] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [activeView, setActiveView] = useState('myCards');

  useEffect(() => {
    checkAuthAndFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAuthAndFetch = async () => {
    if (!isAuthenticated()) {
      await checkAuth();
    }
    await Promise.all([fetchUserCards(), fetchAllCards()]);
  };

  const fetchUserCards = async () => {
    try {
      setLoading(true);
      setError(null);

      const userId = getUserId() || 1;
      const response = await fetch(`/api/users/${userId}/cards`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('/auth');
          return;
        }
        throw new Error('Failed to fetch your cards');
      }

      const data = await response.json();
      setUserCards(data);
    } catch (err) {
      console.error('Error fetching user cards:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllCards = async () => {
    try {
      const response = await fetch('/api/cards');
      if (!response.ok) {
        throw new Error('Failed to load card catalog');
      }
      const data = await response.json();
      setAllCards(data);
    } catch (err) {
      console.error('Error fetching all cards:', err);
      setError((existing) => existing || err.message);
    }
  };

  const handleDeleteCard = async (userCardId, cardName, cardId = null) => {
    if (!window.confirm(`Remove ${cardName} from your wallet?`)) {
      return;
    }

    try {
      setDeleteLoading(userCardId);
      const response = await fetch(`/api/user-cards/${userCardId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove card');
      }

      setUserCards((prev) => prev.filter((userCard) => userCard.id !== userCardId));
      if (cardId) {
        setSelectedForComparison((prev) => prev.filter((card) => card.id !== cardId));
      }
    } catch (err) {
      console.error('Error deleting card:', err);
      setError(err.message);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleApplyClick = (card) => {
    if (card.applicationUrl) {
      if (typeof gtag !== 'undefined') {
        gtag('event', 'affiliate_click', {
          card_name: card.name,
          issuer: card.issuer,
          annual_fee: card.annualFee,
          source: 'wallet_page',
        });
      }
      window.open(card.applicationUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const toggleComparisonCard = (card) => {
    setSelectedForComparison((prev) => {
      const exists = prev.find((comparisonCard) => comparisonCard.id === card.id);
      if (exists) {
        return prev.filter((comparisonCard) => comparisonCard.id !== card.id);
      }

      if (prev.length >= 3) {
        return [card, ...prev.slice(1)];
      }

      return [...prev, card];
    });
  };

  const recommendedCards = useMemo(() => {
    const userCardIds = new Set(
      userCards.map((userCard) => userCard.card?.id).filter(Boolean),
    );

    return allCards.filter((card) => !userCardIds.has(card.id) && card.isActive);
  }, [allCards, userCards]);

  const uniqueIssuers = useMemo(() => {
    const issuers = new Set(allCards.map((card) => card.issuer).filter(Boolean));
    return ['all', ...Array.from(issuers)];
  }, [allCards]);

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredUserCards = useMemo(() => {
    return userCards
      .filter((userCard) => {
        const card = userCard.card;
        if (!card) return false;
        const matchesSearch = !normalizedSearch
          || card.name.toLowerCase().includes(normalizedSearch)
          || card.issuer.toLowerCase().includes(normalizedSearch);
        const matchesIssuer = filterIssuer === 'all' || card.issuer === filterIssuer;
        return matchesSearch && matchesIssuer;
      })
      .map((userCard) => userCard.card);
  }, [userCards, normalizedSearch, filterIssuer]);

  const filteredCatalogCards = useMemo(() => {
    return allCards.filter((card) => {
      if (!card.isActive) return false;
      const matchesSearch = !normalizedSearch
        || card.name.toLowerCase().includes(normalizedSearch)
        || card.issuer.toLowerCase().includes(normalizedSearch);
      const matchesIssuer = filterIssuer === 'all' || card.issuer === filterIssuer;
      return matchesSearch && matchesIssuer;
    });
  }, [allCards, normalizedSearch, filterIssuer]);

  const cardsToDisplay = useMemo(() => {
    if (activeView === 'myCards') return filteredUserCards;
    if (activeView === 'browse') return filteredCatalogCards;
    return recommendedCards.slice(0, 8);
  }, [activeView, filteredUserCards, filteredCatalogCards, recommendedCards]);

  const userCardMap = useMemo(() => {
    const map = new Map();
    userCards.forEach((userCard) => {
      if (userCard.card?.id) {
        map.set(userCard.card.id, userCard);
      }
    });
    return map;
  }, [userCards]);

  const totalCards = userCards.length;
  const totalAnnualFees = userCards.reduce(
    (sum, userCard) => sum + (userCard.card?.annualFee || 0),
    0,
  );
  const totalBenefitValue = userCards.reduce((sum, userCard) => {
    const benefits = userCard.card?.cardBenefits || [];
    return (
      sum
      + benefits.reduce((innerSum, benefit) => innerSum + (benefit.valueAmount || 0), 0)
    );
  }, 0);
  const netValue = totalBenefitValue - totalAnnualFees;

  const openCardModal = (card) => {
    setSelectedCard(card);
    setShowModal(true);
  };

  const CardModal = () => {
    const [imageError, setImageError] = useState(false);
    const [modalImage, setModalImage] = useState(selectedCard?.cardImageUrl || null);
    const [modalGradient, setModalGradient] = useState(null);

    useEffect(() => {
      if (!selectedCard) return undefined;

      let ignore = false;

      setImageError(false);
      setModalImage(selectedCard.cardImageUrl || null);
      setModalGradient(null);

      async function loadArt() {
        try {
          const response = await fetch(`/api/card-image/${selectedCard.id}`);
          if (!response.ok) return;
          const data = await response.json();
          if (ignore) return;
          if (data.imageUrl) {
            setModalImage(data.imageUrl);
            setImageError(false);
          } else if (data.gradient) {
            setModalGradient(data.gradient);
          }
        } catch (err) {
          // ignore network errors, fallback gradient will render
        }
      }

      loadArt();

      return () => {
        ignore = true;
      };
    }, [selectedCard?.id, selectedCard?.cardImageUrl]);

    if (!selectedCard) return null;
    const card = selectedCard;

    const benefitsByCategory = (card.cardBenefits || []).reduce((acc, benefit) => {
      const categoryName = benefit.subcategory?.category?.name || 'Other';
      if (!acc[categoryName]) {
        acc[categoryName] = [];
      }
      acc[categoryName].push(benefit);
      return acc;
    }, {});

    return (
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div
                className="relative h-56 text-white"
                style={{ background: modalGradient || 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}
              >
                {modalImage && !imageError ? (
                  <img
                    src={modalImage}
                    alt={card.name}
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                  />
                ) : null}
                <div className="absolute inset-0 bg-black/35" />

                <div className="flex h-full flex-col justify-between p-6">
                  <div className="flex items-center justify-between text-sm uppercase tracking-wide text-white/80">
                    <span>{card.issuer}</span>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <h2 className="text-3xl font-semibold drop-shadow-sm">{card.name}</h2>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-white/80">
                      <span>{card.annualFee === 0 ? 'No Annual Fee' : `$${card.annualFee} annual fee`}</span>
                      {card.signupBonus ? <span>• {card.signupBonus}</span> : null}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowROICalculator(true)}
                    className="flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
                  >
                    <Calculator className="h-4 w-4" />
                    ROI Calculator
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleComparisonCard(card)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                      selectedForComparison.find((comparisonCard) => comparisonCard.id === card.id)
                        ? 'bg-purple-600 text-white hover:bg-purple-500'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <GitCompare className="h-4 w-4" />
                    {selectedForComparison.find((comparisonCard) => comparisonCard.id === card.id)
                      ? 'In Comparison'
                      : 'Compare Card'}
                  </button>

                  {card.applicationUrl && (
                    <button
                      type="button"
                      onClick={() => handleApplyClick(card)}
                      className="flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
                    >
                      Apply Now
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-5">
                  {Object.entries(benefitsByCategory).map(([categoryName, benefits]) => (
                    <div key={categoryName}>
                      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {categoryName}
                      </div>
                      <div className="mt-3 space-y-2">
                        {benefits.map((benefit) => (
                          <div
                            key={benefit.id}
                            className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50/60 p-3"
                          >
                            <div className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-500/10">
                              <Check className="h-3.5 w-3.5 text-blue-600" />
                            </div>
                            <div className="text-sm text-gray-700">
                              <div>{benefit.benefitDetails}</div>
                              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                                {benefit.valueAmount ? <span>Value: ${benefit.valueAmount}</span> : null}
                                {benefit.frequency && benefit.frequency !== 'None' ? (
                                  <span>{benefit.frequency}</span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {(!card.cardBenefits || card.cardBenefits.length === 0) && (
                    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
                      Benefits coming soon.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1]">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-gray-400" />
          <p className="text-gray-600">Loading your wallet...</p>
        </div>
      </div>
    );
  }

  const showApplyButton = activeView !== 'myCards';

  return (
    <div className="min-h-screen bg-[#f8f6f1]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="rounded-full bg-white/70 p-2 text-gray-600 shadow-sm transition hover:bg-white"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-3xl font-semibold text-gray-900">My Wallet</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Track annual fees, perks, and signup bonuses across every card you own or are considering.
                </p>
              </div>
            </div>

            {selectedForComparison.length > 0 && (
              <button
                type="button"
                onClick={() => setShowComparison(true)}
                className="inline-flex items-center gap-2 self-start rounded-full bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-500"
              >
                <GitCompare className="h-4 w-4" />
                Compare ({selectedForComparison.length})
              </button>
            )}
          </header>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <CardIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-semibold text-gray-900">{totalCards}</div>
                  <div className="text-sm text-gray-500">Cards in wallet</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-semibold text-gray-900">${totalAnnualFees.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Annual fees owed</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-2xl font-semibold text-gray-900">${totalBenefitValue.toLocaleString()}</div>
                  <div className="text-sm text-gray-500">Perk value tracked</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className={`text-2xl font-semibold ${netValue >= 0 ? 'text-gray-900' : 'text-rose-600'}`}>
                    {netValue >= 0 ? '+' : ''}${Math.abs(netValue).toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">Net annual value</div>
                </div>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-3xl border border-gray-100 bg-white/80 p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by card or issuer"
                  className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-700 shadow-sm transition placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Issuer
                </label>
                <select
                  value={filterIssuer}
                  onChange={(event) => setFilterIssuer(event.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {uniqueIssuers.map((issuer) => (
                    <option key={issuer} value={issuer}>
                      {issuer === 'all' ? 'All issuers' : issuer}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {viewTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveView(tab.id)}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                      activeView === tab.id
                        ? 'bg-gray-900 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    aria-pressed={activeView === tab.id}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {cardsToDisplay.map((card) => {
                if (!card) return null;
                const userCard = userCardMap.get(card.id);
                return (
                  <CompactCreditCard
                    key={card.id}
                    card={card}
                    onOpen={openCardModal}
                    onToggleCompare={toggleComparisonCard}
                    isCompared={Boolean(selectedForComparison.find((comparisonCard) => comparisonCard.id === card.id))}
                    showApplyButton={showApplyButton}
                    onApply={handleApplyClick}
                    onRemove={userCard && activeView === 'myCards'
                      ? () => handleDeleteCard(userCard.id, card.name, card.id)
                      : undefined}
                    removeLoading={userCard ? deleteLoading === userCard.id : false}
                  />
                );
              })}
            </div>

            {!cardsToDisplay.length && (
              <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 py-12 text-center text-sm text-gray-500">
                {activeView === 'myCards'
                  ? 'No cards match your filters yet.'
                  : activeView === 'browse'
                    ? 'No catalog cards match your search just yet.'
                    : 'You are already holding the top cards for your profile.'}
              </div>
            )}

            {showApplyButton && (
              <p className="text-xs text-gray-400">
                We may receive compensation when you click on links to products from our partners. This keeps the checklist free for you.
              </p>
            )}
          </section>
        </div>
      </div>

      <CardModal />

      {showComparison && (
        <CardComparison
          cards={selectedForComparison}
          onClose={() => setShowComparison(false)}
          onApply={handleApplyClick}
        />
      )}

      {showROICalculator && selectedCard && (
        <ROICalculator card={selectedCard} onClose={() => setShowROICalculator(false)} />
      )}
    </div>
  );
};

export default EnhancedMyWallet;
