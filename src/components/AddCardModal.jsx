import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, CreditCard, DollarSign, Check } from 'lucide-react';
import useStore from '../stores/useStore';

const AddCardModal = () => {
  const { showAddCardModal, toggleAddCardModal, addUserCard, fetchUserCards } = useStore();
  const [availableCards, setAvailableCards] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [addedCards, setAddedCards] = useState(new Set());

  useEffect(() => {
    if (showAddCardModal) {
      fetchAvailableCards();
    }
  }, [showAddCardModal]);

  const fetchAvailableCards = async () => {
    try {
      const response = await fetch('/api/cards');
      const data = await response.json();

      // Get user's existing cards
      const userCardsResponse = await fetch('/api/users/2/cards');
      const userCards = await userCardsResponse.json();
      const userCardIds = new Set(userCards.map(uc => uc.card.id));

      // Filter out cards the user already has
      const available = data.filter(card => !userCardIds.has(card.id));
      setAvailableCards(available);
    } catch (error) {
      console.error('Error fetching cards:', error);
    }
  };

  const handleAddCard = async () => {
    if (!selectedCard) return;

    setLoading(true);
    try {
      await addUserCard(2, selectedCard.id, {});
      setAddedCards(prev => new Set([...prev, selectedCard.id]));

      // Refresh the user's cards
      await fetchUserCards(2);

      // Clear selection
      setSelectedCard(null);

      // Close modal after a short delay
      setTimeout(() => {
        toggleAddCardModal();
        setAddedCards(new Set());
      }, 1500);
    } catch (error) {
      console.error('Error adding card:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCards = availableCards.filter(card =>
    card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.issuer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!showAddCardModal) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={toggleAddCardModal}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-card rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-hidden rainbow-shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Add a Credit Card</h2>
            <button
              onClick={toggleAddCardModal}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search cards by name or issuer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/50 border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 backdrop-blur-sm"
            />
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
            {filteredCards.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No available cards found</p>
                <p className="text-sm text-slate-400 mt-1">You may have already added all cards</p>
              </div>
            ) : (
              filteredCards.map((card) => (
                <motion.div
                  key={card.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => !addedCards.has(card.id) && setSelectedCard(card)}
                  className={`relative p-4 rounded-xl cursor-pointer transition-all ${
                    addedCards.has(card.id)
                      ? 'bg-green-50 border-2 border-green-500'
                      : selectedCard?.id === card.id
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg'
                      : 'bg-white/50 border border-white/30 hover:bg-white/70'
                  }`}
                >
                  {addedCards.has(card.id) && (
                    <div className="absolute top-2 right-2">
                      <Check className="w-5 h-5 text-green-600" />
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className={`font-semibold ${
                        selectedCard?.id === card.id ? 'text-white' : 'text-slate-900'
                      }`}>
                        {card.name}
                      </h3>
                      <p className={`text-sm ${
                        selectedCard?.id === card.id ? 'text-white/80' : 'text-slate-500'
                      }`}>
                        {card.issuer}
                      </p>
                    </div>
                    <CreditCard className={`w-6 h-6 ${
                      selectedCard?.id === card.id ? 'text-white/80' : 'text-slate-400'
                    }`} />
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-1">
                      <DollarSign className={`w-4 h-4 ${
                        selectedCard?.id === card.id ? 'text-white/80' : 'text-slate-400'
                      }`} />
                      <span className={`text-sm font-medium ${
                        selectedCard?.id === card.id ? 'text-white' : 'text-slate-700'
                      }`}>
                        ${card.annualFee}/year
                      </span>
                    </div>
                    {addedCards.has(card.id) && (
                      <span className="text-xs text-green-600 font-medium">Added!</span>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6 pt-6 border-t border-white/20">
            <button
              onClick={toggleAddCardModal}
              className="flex-1 px-4 py-3 bg-white/50 border border-white/30 text-slate-700 rounded-xl hover:bg-white/70 backdrop-blur-sm transition-all font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleAddCard}
              disabled={!selectedCard || loading || addedCards.has(selectedCard?.id)}
              className={`button-rainbow flex-1 px-4 py-3 text-white rounded-xl font-medium transition-all relative overflow-hidden ${
                (!selectedCard || loading || addedCards.has(selectedCard?.id))
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:scale-105'
              }`}
            >
              <span className="relative z-10">
                {loading ? 'Adding...' : addedCards.has(selectedCard?.id) ? 'Added!' : 'Add Card'}
              </span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AddCardModal;