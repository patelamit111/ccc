import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, CreditCard, Shield, TrendingUp, Zap, Search, Check, Menu, X, Smartphone, LogOut, User, Star, Users, DollarSign, Calculator, Target, Play, Mail, ExternalLink, Award, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../stores/useAuthStore';

const ResponsiveLandingPage = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [allCards, setAllCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);
  const [cardRotation, setCardRotation] = useState({ x: 0, y: 0 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBenefits, setShowBenefits] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [email, setEmail] = useState('');
  const cardRef = useRef(null);

  // Premium cards with affiliate data
  const premiumCards = [
    {
      id: 1,
      name: 'Chase Sapphire Reserve',
      issuer: 'Chase',
      annualFee: 550,
      signupBonus: '60,000 points',
      signupBonusValue: '$900',
      keyBenefits: ['$300 Travel Credit', 'Priority Pass Lounge Access', '3X Points on Travel & Dining'],
      affiliateUrl: 'https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve',
      cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_reserve_card.png',
      rating: 4.8
    },
    {
      id: 2,
      name: 'Amex Platinum Card',
      issuer: 'American Express',
      annualFee: 695,
      signupBonus: '80,000 points',
      signupBonusValue: '$1,000',
      keyBenefits: ['$200 Hotel Credit', 'Centurion Lounge Access', '5X Points on Flights'],
      affiliateUrl: 'https://www.americanexpress.com/us/credit-cards/card/platinum/',
      cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/platinum-card.png',
      rating: 4.7
    },
    {
      id: 3,
      name: 'Capital One Venture X',
      issuer: 'Capital One',
      annualFee: 395,
      signupBonus: '75,000 miles',
      signupBonusValue: '$750',
      keyBenefits: ['$300 Travel Credit', 'Priority Pass Access', '2X Miles on Everything'],
      affiliateUrl: 'https://www.capitalone.com/credit-cards/venture-x/',
      cardImageUrl: 'https://ecm.capitalone.com/WCM/card/products/venture-x-cardart.png',
      rating: 4.6
    },
    {
      id: 4,
      name: 'Chase Sapphire Preferred',
      issuer: 'Chase',
      annualFee: 95,
      signupBonus: '60,000 points',
      signupBonusValue: '$750',
      keyBenefits: ['No Foreign Transaction Fees', '2X Points on Travel & Dining', 'Travel Protection'],
      affiliateUrl: 'https://creditcards.chase.com/rewards-credit-cards/sapphire/preferred',
      cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_preferred_card.png',
      rating: 4.5
    },
    {
      id: 5,
      name: 'Citi Premier Card',
      issuer: 'Citi',
      annualFee: 95,
      signupBonus: '60,000 points',
      signupBonusValue: '$600',
      keyBenefits: ['3X Points on Gas & Groceries', 'Transfer Partners', '$100 Hotel Credit'],
      affiliateUrl: 'https://www.citi.com/credit-cards/citi-premier-credit-card',
      cardImageUrl: 'https://www.citi.com/CRD/images/citi-premier-card.png',
      rating: 4.4
    }
  ];

  const sampleCards = premiumCards.slice(0, 3);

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
      // Set default card if none selected
      if (!selectedCard && data.length > 0) {
        setSelectedCard(data[0]);
      }
    } catch (error) {
      setAllCards(sampleCards);
      setSelectedCard(sampleCards[0]);
    }
  };

  const handleCardSelect = (card) => {
    setSelectedCard(card);
    setSearchTerm(card.name);
    setFilteredCards([]);
    setShowBenefits(true);

    // Fetch benefits for selected card
    fetchCardBenefits(card.id);
  };

  const fetchCardBenefits = async (cardId) => {
    try {
      const response = await fetch(`/api/cards/${cardId}/benefits`);
      const benefits = await response.json();
      setSelectedCard(prev => ({ ...prev, cardBenefits: benefits }));
    } catch (error) {
      console.error('Error fetching benefits:', error);
    }
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
    setCardRotation({ x: y, y: x });
  };

  const handleMouseLeave = () => {
    setCardRotation({ x: 0, y: 0 });
  };

  const displayCard = selectedCard || sampleCards[0];

  // Get sample benefits from selected card or use defaults
  const sampleBenefits = displayCard.cardBenefits?.slice(0, 4).map(b => b.benefitDetails) || [
    '✈️ Airport lounge access worldwide',
    '💰 $300 annual travel credit',
    '🛡️ Premium travel insurance',
    '🚗 Primary rental car coverage'
  ];

  return (
    <div className="min-h-screen bg-[#fcfbfa] overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="container mx-auto px-4 py-4 md:py-6">
          <nav className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center"
                   style={{
                     background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
                   }}>
                <CreditCard className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <span className="text-lg md:text-xl font-semibold text-gray-900">
                CreditCardChecklist
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <button className="text-gray-600 hover:text-gray-900 transition-colors">Features</button>
              <button className="text-gray-600 hover:text-gray-900 transition-colors">Pricing</button>
              <button className="text-gray-600 hover:text-gray-900 transition-colors">About</button>

              {isAuthenticated() ? (
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => navigate('/app')}
                    className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
                  >
                    My Wallet
                  </button>
                  <div className="flex items-center gap-2 text-gray-600">
                    <User className="w-4 h-4" />
                    <span className="text-sm">{user?.name || user?.email}</span>
                    <button
                      onClick={logout}
                      className="p-1 hover:text-gray-900 transition-colors"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => navigate('/auth')}
                    className="text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => navigate('/auth')}
                    className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </nav>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 py-4 border-t border-gray-100">
              <div className="flex flex-col gap-4">
                <button className="text-gray-600 text-left">Features</button>
                <button className="text-gray-600 text-left">Pricing</button>
                <button className="text-gray-600 text-left">About</button>
                {isAuthenticated() ? (
                  <>
                    <button
                      onClick={() => navigate('/app')}
                      className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-medium"
                    >
                      My Wallet
                    </button>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{user?.name || user?.email}</span>
                      <button
                        onClick={logout}
                        className="text-gray-600 hover:text-gray-900 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => navigate('/auth')}
                      className="text-gray-600 text-left"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => navigate('/auth')}
                      className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-medium"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-8 md:py-20">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Trust indicator */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-sm text-gray-600">Trusted by 10,000+ cardholders</span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-gray-900">
              Your Credit Cards Have
              <br />
              <span className="relative">
                <span className="relative z-10">$5,000+ in Hidden Benefits</span>
                <div className="absolute -bottom-2 left-0 right-0 h-3 opacity-30"
                     style={{
                       background: 'linear-gradient(90deg, #ff8041 0%, #edc74a 33%, #2e2af6 66%, #f54f4f 100%)',
                       filter: 'blur(8px)'
                     }} />
              </span>
            </h1>

            {/* 3-point value proposition */}
            <div className="mb-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg md:text-xl text-gray-700 font-medium">Track every benefit before it expires</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg md:text-xl text-gray-700 font-medium">Find the perfect card for your spending</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg md:text-xl text-gray-700 font-medium">Never miss another $300 travel credit</span>
              </div>
            </div>

            {/* Interactive Demo Search Bar */}
            <div className="mb-8 relative">
              <div className="mb-3">
                <span className="text-sm font-medium text-gray-600 uppercase tracking-wider">Try it now - search for your card:</span>
              </div>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="e.g., Chase Sapphire Reserve, Amex Platinum..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 md:py-4 bg-white border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
              />

              {/* Search Results */}
              {filteredCards.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xl z-10">
                  {filteredCards.slice(0, 5).map((card) => (
                    <button
                      key={card.id}
                      onClick={() => handleCardSelect(card)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                    >
                      <div className="font-medium text-gray-900">{card.name}</div>
                      <div className="text-sm text-gray-500">{card.issuer} • ${card.annualFee} annual fee</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Benefits List */}
            {showBenefits && selectedCard && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 bg-green-50 rounded-2xl p-4 border border-green-200"
              >
                <h3 className="text-sm font-semibold text-green-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Benefits for {selectedCard.name}
                </h3>
                <div className="space-y-3">
                  {sampleBenefits.map((benefit, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      className="flex items-center gap-3"
                    >
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-gray-800 font-medium">{benefit}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            <button
              onClick={() => navigate(isAuthenticated() ? '/app' : '/auth')}
              className="px-8 py-4 text-white rounded-2xl font-bold text-lg hover:shadow-lg transition-all flex items-center gap-3 w-full sm:w-auto justify-center group"
              style={{
                background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
              }}
            >
              {isAuthenticated() ? 'View My Wallet' : 'Start Tracking Benefits'}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Trust indicators below CTA */}
            <div className="mt-4 text-sm text-gray-600">
              <span>✓ 100% Free Forever</span> •
              <span> ✓ No Credit Check</span> •
              <span> ✓ Bank-Level Security</span>
            </div>
          </motion.div>

          {/* Right Content - Card Display */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative flex justify-center items-center"
          >
            {/* Rainbow Glow Behind Card */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-[90%] h-[90%] opacity-50"
                   style={{
                     background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
                     filter: 'blur(40px)',
                     borderRadius: '30px'
                   }} />
            </div>

            {/* Credit Card */}
            <motion.div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative z-10 w-full max-w-md"
              animate={{
                rotateX: cardRotation.x,
                rotateY: cardRotation.y
              }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 30
              }}
              style={{
                transformStyle: 'preserve-3d',
                perspective: 1000
              }}
            >
              <div
                className="aspect-[1.586/1] rounded-2xl md:rounded-3xl relative overflow-hidden shadow-2xl"
                style={{
                  background: displayCard.cardImageUrl
                    ? `url(${displayCard.cardImageUrl}) center/cover`
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  transform: 'translateZ(50px)'
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 md:bottom-8 left-4 md:left-8 text-white">
                  <div className="text-xs md:text-sm opacity-90 font-medium mb-1 md:mb-2">{displayCard.issuer}</div>
                  <div className="text-xl md:text-3xl font-bold mb-1 md:mb-2">{displayCard.name}</div>
                  <div className="text-xs md:text-sm opacity-90">Annual Fee: ${displayCard.annualFee}</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">182</div>
                <div className="text-gray-600 font-medium">Cards Tracked</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">$2M+</div>
                <div className="text-gray-600 font-medium">Benefits Found</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">10,000+</div>
                <div className="text-gray-600 font-medium">Happy Users</div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>Bank-Level Security</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>No Credit Check</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>100% Free</span>
              </div>
            </div>
          </motion.div>

          {/* Testimonials */}
          <div className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-gray-900">
              Real cardholders, real savings
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-lg"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "I found $1,200 in unused airline credits I completely forgot about. This tool pays for itself instantly!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                    SM
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Sarah M.</div>
                    <div className="text-sm text-gray-500">Chase Sapphire Reserve holder</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl p-6 shadow-lg"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "The comparison tool helped me choose Venture X over Sapphire and I'm saving $200 annually on fees."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center text-white font-semibold text-sm">
                    MD
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Mike D.</div>
                    <div className="text-sm text-gray-500">Capital One Venture X holder</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl p-6 shadow-lg"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "Finally optimized my wallet and saved $450 on annual fees. Wish I'd found this tool years ago!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-400 to-red-500 flex items-center justify-center text-white font-semibold text-sm">
                    JK
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Jennifer K.</div>
                    <div className="text-sm text-gray-500">Amex Platinum holder</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* App Screenshot Section */}
      <section className="container mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Manage All Your Cards in One Place
          </h2>
          <p className="text-lg text-gray-600">
            Track benefits, monitor annual fees, and maximize every card's value
          </p>
        </div>

        {/* App Screenshot Mock */}
        <div className="relative max-w-6xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
            {/* Browser Bar */}
            <div className="bg-gray-100 px-4 py-3 flex items-center gap-2 border-b border-gray-200">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-white rounded-lg px-4 py-1 text-sm text-gray-600">
                  creditcardchecklist.com/app
                </div>
              </div>
            </div>

            {/* App Content */}
            <div className="p-8 bg-[#fcfbfa]">
              <div className="flex gap-8">
                {/* Cards Grid Preview */}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">My Wallet</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {sampleCards.map((card, index) => (
                      <div
                        key={index}
                        className="aspect-[1.586/1] rounded-xl overflow-hidden shadow-lg"
                        style={{
                          background: card.cardImageUrl
                            ? `url(${card.cardImageUrl}) center/cover`
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          backgroundSize: 'cover'
                        }}
                      >
                        <div className="h-full bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                          <div className="text-white">
                            <div className="text-xs opacity-90">{card.issuer}</div>
                            <div className="text-sm font-bold truncate">{card.name}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stats Sidebar Preview */}
                <div className="w-64 bg-white rounded-2xl p-6 border border-gray-100">
                  <h4 className="font-semibold text-gray-900 mb-4">Wallet Stats</h4>
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-2xl font-bold text-gray-900">12</div>
                      <div className="text-xs text-gray-600">Total Cards</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-2xl font-bold text-gray-900">$4,850</div>
                      <div className="text-xs text-gray-600">Annual Fees</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="text-2xl font-bold text-gray-900">156</div>
                      <div className="text-xs text-gray-600">Total Benefits</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile App Icon */}
          <div className="absolute -bottom-6 -right-6 md:-bottom-10 md:-right-10">
            <div className="bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3">
              <Smartphone className="w-8 h-8 text-gray-700" />
              <div>
                <div className="text-sm font-semibold text-gray-900">Mobile Friendly</div>
                <div className="text-xs text-gray-600">Access anywhere</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase - 3 Compelling Sections */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gray-900">
            Stop leaving money on the table
          </h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
            Our smart tools help you find, track, and maximize every benefit in your wallet
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Track Every Benefit */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-center group"
          >
            <div className="relative mb-8">
              <div className="w-24 h-24 mx-auto rounded-3xl flex items-center justify-center mb-6"
                   style={{
                     background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 100%)',
                   }}>
                <Target className="w-12 h-12 text-white" />
              </div>

              {/* Visual Preview */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg max-w-sm mx-auto">
                <h4 className="font-semibold text-gray-900 mb-4 text-left">Active Benefits</h4>
                <div className="space-y-3">
                  {[
                    { icon: '✈️', text: 'Travel Credit: $180 remaining', status: 'active' },
                    { icon: '🏨', text: 'Hotel Credit: $100 available', status: 'active' },
                    { icon: '🍽️', text: 'Dining Credit: $50 unused', status: 'expiring' },
                    { icon: '🚗', text: 'Car Rental Status: Elite', status: 'active' }
                  ].map((benefit, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <span className="text-lg">{benefit.icon}</span>
                      <span className="text-gray-700 flex-1 text-left">{benefit.text}</span>
                      <div className={`w-2 h-2 rounded-full ${benefit.status === 'expiring' ? 'bg-red-400' : 'bg-green-400'}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-4">Track Every Benefit</h3>
            <p className="text-gray-600 mb-6">
              Monitor all your card perks in one dashboard. Get alerts before credits expire and benefits reset.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Check className="w-4 h-4 text-green-500" />
              <span>Never miss another credit</span>
            </div>
          </motion.div>

          {/* Compare Like a Pro */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-center group"
          >
            <div className="relative mb-8">
              <div className="w-24 h-24 mx-auto rounded-3xl flex items-center justify-center mb-6"
                   style={{
                     background: 'linear-gradient(135deg, #2e2af6 0%, #f54f4f 100%)',
                   }}>
                <TrendingUp className="w-12 h-12 text-white" />
              </div>

              {/* Comparison Preview */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg max-w-sm mx-auto">
                <h4 className="font-semibold text-gray-900 mb-4 text-left">Card Comparison</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="font-medium text-gray-800">Sapphire Reserve</div>
                    <div className="text-gray-600">Annual Fee: $550</div>
                    <div className="text-green-600">Travel Credit: $300</div>
                    <div className="text-blue-600">Lounge Access: ✓</div>
                  </div>
                  <div className="space-y-2">
                    <div className="font-medium text-gray-800">Venture X</div>
                    <div className="text-gray-600">Annual Fee: $395</div>
                    <div className="text-green-600">Travel Credit: $300</div>
                    <div className="text-blue-600">Lounge Access: ✓</div>
                  </div>
                </div>
                <div className="mt-4 p-2 bg-green-50 rounded-lg text-sm text-green-800 text-left">
                  💡 Venture X saves you $155/year
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-4">Compare Like a Pro</h3>
            <p className="text-gray-600 mb-6">
              Side-by-side comparisons reveal which cards truly offer the best value for your spending habits.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Check className="w-4 h-4 text-green-500" />
              <span>Make smarter card choices</span>
            </div>
          </motion.div>

          {/* Calculate Your ROI */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="text-center group"
          >
            <div className="relative mb-8">
              <div className="w-24 h-24 mx-auto rounded-3xl flex items-center justify-center mb-6"
                   style={{
                     background: 'linear-gradient(135deg, #edc74a 0%, #ff8041 100%)',
                   }}>
                <Calculator className="w-12 h-12 text-white" />
              </div>

              {/* ROI Calculator Preview */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg max-w-sm mx-auto">
                <h4 className="font-semibold text-gray-900 mb-4 text-left">Your ROI Calculator</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Annual Benefits Used:</span>
                    <span className="font-semibold">$2,150</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Annual Fees Paid:</span>
                    <span className="font-semibold text-red-600">-$1,240</span>
                  </div>
                  <hr className="border-gray-200" />
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900">Net Annual Value:</span>
                    <span className="font-bold text-2xl text-green-600">+$910</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-800 text-center">183% ROI</div>
                  <div className="text-xs text-green-600 text-center">You're doing great!</div>
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-4">Calculate Your ROI</h3>
            <p className="text-gray-600 mb-6">
              See exactly how much value you're getting from each card and optimize your wallet for maximum returns.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Check className="w-4 h-4 text-green-500" />
              <span>Maximize your wallet's value</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Premium Card Showcase Carousel */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Premium Cards
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Discover top-rated cards with amazing signup bonuses
            </p>
          </div>

          <div className="relative max-w-6xl mx-auto">
            {/* Carousel Container */}
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${currentCardIndex * 100}%)` }}
              >
                {premiumCards.map((card, index) => (
                  <div key={card.id} className="w-full flex-shrink-0 px-4">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-white rounded-3xl shadow-xl overflow-hidden max-w-2xl mx-auto"
                    >
                      <div className="md:flex">
                        {/* Card Image */}
                        <div className="md:w-1/2 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-8">
                          <div
                            className="w-full max-w-sm aspect-[1.586/1] rounded-2xl shadow-2xl"
                            style={{
                              background: card.cardImageUrl
                                ? `url(${card.cardImageUrl}) center/cover`
                                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            }}
                          >
                            <div className="h-full bg-gradient-to-t from-black/50 to-transparent rounded-2xl" />
                          </div>
                        </div>

                        {/* Card Details */}
                        <div className="md:w-1/2 p-8">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star key={star} className={`w-4 h-4 ${star <= Math.floor(card.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600">{card.rating}</span>
                          </div>

                          <h3 className="text-2xl font-bold text-gray-900 mb-2">{card.name}</h3>
                          <p className="text-gray-600 mb-4">{card.issuer}</p>

                          <div className="bg-green-50 rounded-xl p-4 mb-6">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-green-800 mb-1">
                                {card.signupBonus} bonus
                              </div>
                              <div className="text-green-600 text-sm mb-2">
                                Worth {card.signupBonusValue}
                              </div>
                              <div className="text-xs text-green-700">
                                *After minimum spending requirement
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 mb-6">
                            {card.keyBenefits.map((benefit, i) => (
                              <div key={i} className="flex items-center gap-2 text-sm">
                                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                                <span className="text-gray-700">{benefit}</span>
                              </div>
                            ))}
                          </div>

                          <div className="text-sm text-gray-600 mb-6">
                            Annual Fee: <span className="font-semibold">${card.annualFee}</span>
                          </div>

                          <button
                            onClick={() => window.open(card.affiliateUrl, '_blank', 'noopener,noreferrer')}
                            className="w-full px-6 py-3 text-white rounded-2xl font-semibold text-lg hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
                            style={{
                              background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
                            }}
                          >
                            Apply Now
                            <ExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </button>

                          <p className="text-xs text-gray-500 mt-2 text-center">
                            We may earn commission from this partner
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            <button
              onClick={() => setCurrentCardIndex(prev => prev === 0 ? premiumCards.length - 1 : prev - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <button
              onClick={() => setCurrentCardIndex(prev => prev === premiumCards.length - 1 ? 0 : prev + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="w-6 h-6 text-gray-600" />
            </button>

            {/* Dots Indicator */}
            <div className="flex justify-center gap-2 mt-8">
              {premiumCards.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentCardIndex(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentCardIndex ? 'bg-gray-900' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Additional Cards Grid */}
          <div className="mt-16">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
              More Premium Cards
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {premiumCards.slice(0, 3).map((card) => (
                <div key={`grid-${card.id}`} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`w-3 h-3 ${star <= Math.floor(card.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-gray-600">{card.rating}</span>
                  </div>

                  <h4 className="font-bold text-gray-900 mb-1 text-lg">{card.name}</h4>
                  <p className="text-gray-600 text-sm mb-4">{card.issuer}</p>

                  <div className="bg-green-50 rounded-lg p-3 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-800">
                        {card.signupBonusValue}
                      </div>
                      <div className="text-xs text-green-600">
                        signup bonus
                      </div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600 mb-4">
                    Annual Fee: <span className="font-semibold">${card.annualFee}</span>
                  </div>

                  <button
                    onClick={() => window.open(card.affiliateUrl, '_blank', 'noopener,noreferrer')}
                    className="w-full px-4 py-2 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 group"
                  >
                    Apply Now
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            How It Works
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get started in minutes and start maximizing your credit card benefits today
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {/* Step 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-center relative"
            >
              {/* Step Number */}
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl font-bold text-white mb-6"
                   style={{
                     background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 100%)',
                   }}>
                1
              </div>

              {/* Connecting Line (hidden on mobile) */}
              <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gray-200 -translate-y-1/2"
                   style={{ left: '50%', width: 'calc(100% - 2rem)' }} />

              {/* Icon */}
              <div className="w-20 h-20 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center mb-6">
                <CreditCard className="w-10 h-10 text-orange-600" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-4">Add Your Cards</h3>
              <p className="text-gray-600">
                Simply enter your credit cards into your secure wallet. We'll automatically load all the benefits and perks for each card.
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-center relative"
            >
              {/* Step Number */}
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl font-bold text-white mb-6"
                   style={{
                     background: 'linear-gradient(135deg, #2e2af6 0%, #f54f4f 100%)',
                   }}>
                2
              </div>

              {/* Connecting Line (hidden on mobile) */}
              <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gray-200 -translate-y-1/2"
                   style={{ left: '50%', width: 'calc(100% - 2rem)' }} />

              {/* Icon */}
              <div className="w-20 h-20 mx-auto rounded-2xl bg-blue-50 flex items-center justify-center mb-6">
                <Target className="w-10 h-10 text-blue-600" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-4">Track Benefits</h3>
              <p className="text-gray-600">
                Monitor your spending categories, track annual credits, and get alerts before benefits expire or reset.
              </p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              {/* Step Number */}
              <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl font-bold text-white mb-6"
                   style={{
                     background: 'linear-gradient(135deg, #edc74a 0%, #ff8041 100%)',
                   }}>
                3
              </div>

              {/* Icon */}
              <div className="w-20 h-20 mx-auto rounded-2xl bg-green-50 flex items-center justify-center mb-6">
                <TrendingUp className="w-10 h-10 text-green-600" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-4">Maximize Value</h3>
              <p className="text-gray-600">
                Never miss another credit, perk, or benefit. Save hundreds of dollars annually by using every advantage your cards offer.
              </p>
            </motion.div>
          </div>

          {/* Call to Action Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center mt-12"
          >
            <button
              onClick={() => navigate(isAuthenticated() ? '/app' : '/auth')}
              className="px-8 py-4 text-white rounded-2xl font-bold text-lg hover:shadow-lg transition-all flex items-center gap-3 mx-auto group"
              style={{
                background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
              }}
            >
              {isAuthenticated() ? 'Go to My Wallet' : 'Start Free Now'}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="text-sm text-gray-500 mt-3">
              No credit card required • 100% free forever
            </p>
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Start free forever. Upgrade when you're ready for advanced features.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Free Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-3xl p-8 shadow-lg border-2 border-gray-200"
              >
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Start Free</h3>
                  <div className="text-5xl font-bold text-gray-900 mb-2">$0</div>
                  <div className="text-gray-600">Forever</div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Track up to 5 credit cards</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Basic benefit tracking</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Annual fee reminders</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Mobile app access</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Email support</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate(isAuthenticated() ? '/app' : '/auth')}
                  className="w-full px-6 py-3 bg-gray-900 text-white rounded-2xl font-semibold hover:bg-gray-800 transition-colors"
                >
                  {isAuthenticated() ? 'Go to Dashboard' : 'Get Started Free'}
                </button>
              </motion.div>

              {/* Pro Plan (Coming Soon) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-3xl p-8 shadow-xl border-2 relative overflow-hidden"
                style={{ borderColor: '#ff8041' }}
              >
                {/* Popular Badge */}
                <div className="absolute top-0 right-6 transform -translate-y-1/2">
                  <div className="px-4 py-1 text-white text-sm font-semibold rounded-full"
                       style={{ background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 100%)' }}>
                    Coming Soon
                  </div>
                </div>

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Pro</h3>
                  <div className="text-5xl font-bold text-gray-900 mb-2">$9</div>
                  <div className="text-gray-600">per month</div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Unlimited credit cards</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Advanced ROI calculator</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Smart spending recommendations</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Priority support</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Export data & reports</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">Early access to new features</span>
                  </div>
                </div>

                {/* Email Signup for Pro */}
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Here you would typically send the email to your backend
                      console.log('Pro waitlist email:', email);
                      setEmail('');
                      alert('Thanks! We\'ll notify you when Pro launches.');
                    }}
                    className="w-full px-6 py-3 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
                    }}
                  >
                    Join Pro Waitlist
                  </button>
                  <p className="text-xs text-gray-500 text-center">
                    Be the first to know when Pro launches
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mt-20 max-w-3xl mx-auto"
          >
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Frequently Asked Questions
            </h3>
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h4 className="font-semibold text-gray-900 mb-2">Is the free plan really free forever?</h4>
                <p className="text-gray-600">
                  Yes! Our free plan includes core features like tracking up to 5 cards and basic benefit monitoring. No hidden fees, no credit card required.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h4 className="font-semibold text-gray-900 mb-2">How do you keep my data secure?</h4>
                <p className="text-gray-600">
                  We use bank-level encryption and never store your actual credit card numbers. We only track the benefits and features of your cards, not sensitive financial data.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h4 className="font-semibold text-gray-900 mb-2">When will Pro features be available?</h4>
                <p className="text-gray-600">
                  Pro features are launching soon! Join our waitlist to be notified as soon as they're ready. Early subscribers will get special launch pricing.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhanced Footer */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Brand Column */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                     style={{
                       background: 'linear-gradient(135deg, #ff8041 0%, #edc74a 25%, #2e2af6 50%, #f54f4f 100%)',
                     }}>
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-semibold text-white">
                  CreditCardChecklist
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Never miss another credit card benefit. Track every perk, maximize every card.
              </p>
              <div className="text-xs text-gray-500">
                © 2024 CreditCardChecklist. All rights reserved.
              </div>
            </div>

            {/* Card Categories Column */}
            <div>
              <h4 className="font-semibold text-white mb-4">Card Categories</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="/cards/travel" className="text-gray-400 hover:text-white transition-colors">Travel Cards</a></li>
                <li><a href="/cards/cashback" className="text-gray-400 hover:text-white transition-colors">Cash Back Cards</a></li>
                <li><a href="/cards/business" className="text-gray-400 hover:text-white transition-colors">Business Cards</a></li>
                <li><a href="/cards/premium" className="text-gray-400 hover:text-white transition-colors">Premium Cards</a></li>
                <li><a href="/cards/no-annual-fee" className="text-gray-400 hover:text-white transition-colors">No Annual Fee</a></li>
                <li><a href="/cards/student" className="text-gray-400 hover:text-white transition-colors">Student Cards</a></li>
              </ul>
            </div>

            {/* Popular Cards Column */}
            <div>
              <h4 className="font-semibold text-white mb-4">Popular Cards</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="/cards/chase-sapphire-reserve" className="text-gray-400 hover:text-white transition-colors">Chase Sapphire Reserve</a></li>
                <li><a href="/cards/amex-platinum" className="text-gray-400 hover:text-white transition-colors">Amex Platinum</a></li>
                <li><a href="/cards/capital-one-venture-x" className="text-gray-400 hover:text-white transition-colors">Capital One Venture X</a></li>
                <li><a href="/cards/chase-freedom-unlimited" className="text-gray-400 hover:text-white transition-colors">Chase Freedom Unlimited</a></li>
                <li><a href="/cards/amex-gold" className="text-gray-400 hover:text-white transition-colors">Amex Gold</a></li>
                <li><a href="/cards/discover-it" className="text-gray-400 hover:text-white transition-colors">Discover it</a></li>
              </ul>
            </div>

            {/* Company Column */}
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="/about" className="text-gray-400 hover:text-white transition-colors">About Us</a></li>
                <li><a href="/blog" className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                <li><a href="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="/support" className="text-gray-400 hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 mt-12 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
              <div>
                Made with ❤️ to help you maximize your credit card benefits
              </div>
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Bank-Level Security
                </span>
                <span>•</span>
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  No Credit Check
                </span>
              </div>
            </div>

            {/* Affiliate Disclosure */}
            <div className="mt-4 p-4 bg-gray-800 rounded-xl">
              <p className="text-xs text-gray-400 text-center">
                <strong>Affiliate Disclosure:</strong> We may earn commission when you apply for credit cards through our partner links.
                This helps us keep our service free while providing you with the best card recommendations.
                Our reviews and comparisons are always unbiased and based on card features and benefits.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ResponsiveLandingPage;