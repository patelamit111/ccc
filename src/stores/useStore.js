import { create } from 'zustand';

const useStore = create((set, get) => ({
  // User state
  user: null,
  setUser: (user) => set({ user }),

  // Cards state
  userCards: [],
  selectedCard: null,
  isLoadingCards: false,

  // Benefits state
  userBenefits: [],
  upcomingExpirations: [],

  // UI state
  activeView: 'dashboard',
  showAddCardModal: false,

  // Actions
  setUserCards: (cards) => set({ userCards: cards }),
  setSelectedCard: (card) => set({ selectedCard: card }),
  setActiveView: (view) => set({ activeView: view }),
  toggleAddCardModal: () => set((state) => ({ showAddCardModal: !state.showAddCardModal })),

  // Fetch user cards
  fetchUserCards: async (userId) => {
    set({ isLoadingCards: true });
    try {
      const response = await fetch(`/api/users/${userId}/cards`);
      const data = await response.json();
      set({ userCards: data, isLoadingCards: false });
    } catch (error) {
      console.error('Error fetching cards:', error);
      set({ isLoadingCards: false });
    }
  },

  // Add new card
  addUserCard: async (userId, cardId, details) => {
    try {
      const response = await fetch(`/api/users/${userId}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, ...details }),
      });
      const newCard = await response.json();
      set((state) => ({ userCards: [...state.userCards, newCard] }));
      return newCard;
    } catch (error) {
      console.error('Error adding card:', error);
      throw error;
    }
  },

  // Update benefit usage
  updateBenefitUsage: async (userCardId, benefitId, usageData) => {
    try {
      const response = await fetch(`/api/user-cards/${userCardId}/benefits/${benefitId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(usageData),
      });
      const updated = await response.json();

      // Update local state
      set((state) => ({
        userBenefits: state.userBenefits.map(b =>
          b.id === benefitId ? updated : b
        )
      }));

      return updated;
    } catch (error) {
      console.error('Error updating benefit:', error);
      throw error;
    }
  },

  // Update user card details (annual fee date, etc)
  updateUserCard: async (userCardId, updates) => {
    try {
      const response = await fetch(`/api/user-cards/${userCardId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const updated = await response.json();

      // Update local state
      set((state) => ({
        userCards: state.userCards.map(uc =>
          uc.id === userCardId ? updated : uc
        )
      }));

      return updated;
    } catch (error) {
      console.error('Error updating user card:', error);
      throw error;
    }
  },

  // Calculate upcoming expirations
  calculateExpirations: () => {
    const { userCards, userBenefits } = get();
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const expirations = [];

    // Check annual fees
    userCards.forEach(card => {
      if (card.annualFeeDate) {
        const feeDate = new Date(card.annualFeeDate);
        if (feeDate <= thirtyDaysFromNow) {
          expirations.push({
            type: 'annual_fee',
            card: card.card.name,
            date: feeDate,
            amount: card.card.annualFee,
            daysUntil: Math.ceil((feeDate - now) / (1000 * 60 * 60 * 24))
          });
        }
      }

      // Check signup bonus deadline
      if (card.signupBonusDeadline && !card.signupBonusCompleted) {
        const bonusDate = new Date(card.signupBonusDeadline);
        if (bonusDate <= thirtyDaysFromNow) {
          expirations.push({
            type: 'signup_bonus',
            card: card.card.name,
            date: bonusDate,
            requirement: card.card.bonusMinSpend,
            daysUntil: Math.ceil((bonusDate - now) / (1000 * 60 * 60 * 24))
          });
        }
      }
    });

    // Check benefit expirations
    userBenefits.forEach(benefit => {
      if (benefit.expirationDate) {
        const expDate = new Date(benefit.expirationDate);
        if (expDate <= thirtyDaysFromNow) {
          expirations.push({
            type: 'benefit',
            name: benefit.subcategory.name,
            date: expDate,
            daysUntil: Math.ceil((expDate - now) / (1000 * 60 * 60 * 24))
          });
        }
      }
    });

    // Sort by date
    expirations.sort((a, b) => a.date - b.date);
    set({ upcomingExpirations: expirations });
  },
}));

export default useStore;