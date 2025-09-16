import React, { useState, useEffect } from 'react';
import { ArrowRight, CreditCard, Shield, TrendingUp, Zap, Search, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const MobileLandingPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [allCards, setAllCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);

  const sampleCards = [
    { id: 1, name: 'Chase Sapphire Reserve', issuer: 'Chase', annualFee: 550, isAmex: false, imageUrl: null },
    { id: 2, name: 'Amex Platinum', issuer: 'American Express', annualFee: 695, isAmex: true, imageUrl: 'https://u.cubeupload.com/ccbackground/amexbizplat.png' },
    { id: 3, name: 'Capital One Venture X', issuer: 'Capital One', annualFee: 395, isAmex: false, imageUrl: null }
  ];

  const sampleBenefits = [
    '✈️ Airport lounge access worldwide',
    '💰 $300 annual travel credit',
    '🛡️ Premium travel insurance',
    '🚗 Primary rental car coverage'
  ];

  useEffect(() => {
    fetchCards();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = allCards.filter(card =>
        card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.issuer.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCards(filtered);
    } else {
      setFilteredCards([]);
    }
  }, [searchTerm, allCards]);

  const fetchCards = async () => {
    try {
      const response = await fetch('/api/cards');
      const data = await response.json();
      setAllCards(data);
    } catch (error) {
      setAllCards(sampleCards);
    }
  };

  const handleCardSelect = (card) => {
    setSelectedCard(card);
    setSearchTerm(card.name);
    setFilteredCards([]);
  };

  const displayCard = selectedCard || sampleCards[0];

  return (
    <div className="min-h-screen bg-[#fcfbfa] overflow-x-hidden">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-white/50">
        <div className="px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            CreditCardChecklist
          </h1>
          <button
            onClick={() => navigate('/app')}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm rounded-full font-medium"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold mb-4">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Never Miss Another
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Credit Card Benefit
            </span>
          </h2>
          <p className="text-gray-600 mb-8">
            Track every perk, maximize every card
          </p>
        </motion.div>

        {/* Card Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <div
            className="relative h-48 rounded-2xl mx-auto max-w-sm rainbow-shadow-lg"
            style={{
              background: displayCard.imageUrl
                ? `url(${displayCard.imageUrl}) center/cover`
                : displayCard.isAmex
                  ? 'linear-gradient(135deg, #e8e8e8 0%, #d1d1d1 50%, #e8e8e8 100%)'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl" />
            <div className="absolute bottom-4 left-4 text-white">
              <div className="text-xs opacity-90">{displayCard.issuer}</div>
              <div className="text-lg font-bold">{displayCard.name}</div>
              <div className="text-xs mt-1 opacity-90">Annual Fee: ${displayCard.annualFee}</div>
            </div>
          </div>
        </motion.div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search credit cards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-xl border border-white/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          {/* Search Results */}
          {filteredCards.length > 0 && (
            <div className="mt-2 bg-white/90 backdrop-blur-xl rounded-xl border border-white/50 overflow-hidden">
              {filteredCards.slice(0, 5).map((card) => (
                <button
                  key={card.id}
                  onClick={() => handleCardSelect(card)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                >
                  <div className="font-medium text-gray-900">{card.name}</div>
                  <div className="text-sm text-gray-500">{card.issuer}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Benefits Preview */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white/50 p-4 rainbow-shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-3">Sample Benefits</h3>
          <div className="space-y-2">
            {sampleBenefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="flex items-start gap-2"
              >
                <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-4 py-8">
        <h3 className="text-xl font-bold text-center mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Why CreditCardChecklist?
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: <Shield className="w-6 h-6" />, title: 'Track Benefits', desc: 'Never miss a perk' },
            { icon: <TrendingUp className="w-6 h-6" />, title: 'Maximize Value', desc: 'Get your money\'s worth' },
            { icon: <Zap className="w-6 h-6" />, title: 'Smart Alerts', desc: 'Fee reminders' },
            { icon: <CreditCard className="w-6 h-6" />, title: 'All Cards', desc: 'One simple app' }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="bg-white/80 backdrop-blur-xl rounded-xl p-4 border border-white/50"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-lg flex items-center justify-center mb-3">
                {React.cloneElement(feature.icon, { className: 'w-5 h-5 text-purple-600' })}
              </div>
              <h4 className="font-semibold text-gray-800 text-sm mb-1">{feature.title}</h4>
              <p className="text-xs text-gray-600">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-8 pb-20">
        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-6 text-white text-center rainbow-shadow-xl">
          <h3 className="text-xl font-bold mb-2">Ready to maximize your cards?</h3>
          <p className="text-sm opacity-90 mb-4">Join thousands tracking their benefits</p>
          <button
            onClick={() => navigate('/app')}
            className="w-full bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:scale-105 transition-transform"
          >
            Get Started <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default MobileLandingPage;