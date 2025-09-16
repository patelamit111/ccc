import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard, CheckCircle, TrendingUp, Calendar, Bell, Shield,
  Sparkles, Gift, DollarSign, ChevronRight, Star, Users, Zap,
  Search, Plane, Coffee, Tv, ArrowRight, Check, X
} from 'lucide-react';

const LandingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [cardRotation, setCardRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 15;
    const rotateY = (centerX - x) / 15;

    setCardRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setCardRotation({ x: 0, y: 0 });
  };

  // Sample credit cards data
  const sampleCards = [
    {
      id: 1,
      name: 'Chase Sapphire Reserve',
      issuer: 'Chase',
      annualFee: 550,
      gradient: 'from-blue-600 to-indigo-700',
      benefits: [
        { text: '$300 Annual Travel Credit', value: 300 },
        { text: 'Priority Pass Lounge Access', value: 429 },
        { text: '3x Points on Travel & Dining', value: null },
        { text: 'DoorDash DashPass', value: 120 }
      ],
      totalBenefits: 15
    },
    {
      id: 2,
      name: 'Amex Business Platinum',
      issuer: 'American Express',
      annualFee: 695,
      gradient: 'from-slate-300 to-slate-400',
      isAmex: true,
      imageUrl: 'https://u.cubeupload.com/ccbackground/amexbizplat.png',
      benefits: [
        { text: '$200 Airline Fee Credit', value: 200 },
        { text: '$200 Uber Cash', value: 200 },
        { text: '$695 Annual Fee Value', value: 695 },
        { text: '$155 Walmart+ Credit', value: 155 }
      ],
      totalBenefits: 20
    },
    {
      id: 3,
      name: 'Capital One Venture X',
      issuer: 'Capital One',
      annualFee: 395,
      gradient: 'from-gray-800 to-black',
      benefits: [
        { text: '$300 Travel Portal Credit', value: 300 },
        { text: '10,000 Anniversary Miles', value: 100 },
        { text: 'Unlimited Lounge Access', value: 429 },
        { text: 'Hertz Presidents Circle', value: null }
      ],
      totalBenefits: 14
    }
  ];

  const displayCard = selectedCard || sampleCards[0];

  return (
    <div className="min-h-screen bg-[#fcfbfa]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#fcfbfa]/80 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-2xl rainbow-gradient flex items-center justify-center rainbow-shadow-xl">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-[#0d1221]">CreditCardChecklist</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-6"
            >
              <a href="#features" className="text-[#0d1221]/70 hover:text-[#0d1221] font-medium transition-colors">
                Features
              </a>
              <a href="#benefits" className="text-[#0d1221]/70 hover:text-[#0d1221] font-medium transition-colors">
                Benefits
              </a>
              <a href="/app" className="button-rainbow px-6 py-2.5 rounded-full text-white font-medium rainbow-shadow">
                <span>Get Started</span>
              </a>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Background Gradient Orbs */}
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-br from-red-200 to-orange-200 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full blur-3xl opacity-30"></div>

        <div className="container mx-auto max-w-7xl relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6"
            >
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium text-[#0d1221]">Track every credit card benefit</span>
            </motion.div>

            <h1 className="text-6xl md:text-7xl font-bold text-[#0d1221] mb-6 leading-tight">
              Never Miss Another
              <span className="block text-gradient-rainbow">Credit Card Benefit</span>
            </h1>

            <p className="text-xl text-[#0d1221]/70 mb-10 max-w-2xl mx-auto">
              Track annual credits, maximize rewards, and get alerts before fees hit.
              The smart way to manage all your premium credit cards.
            </p>

            <div className="flex gap-4 justify-center">
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="/app"
                className="button-rainbow px-8 py-4 rounded-full text-white font-medium text-lg rainbow-shadow-xl"
              >
                <span className="flex items-center gap-2">
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </span>
              </motion.a>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 glass-card rounded-full font-medium text-lg text-[#0d1221] hover:bg-white/90 transition-colors"
              >
                See How It Works
              </motion.button>
            </div>
          </motion.div>

          {/* Interactive Card Display */}
          <div className="relative">
            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="max-w-2xl mx-auto mb-8"
            >
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0d1221]/40" />
                <input
                  type="text"
                  placeholder="Search cards: Chase, Amex, Capital One..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 glass-card rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
              </div>
            </motion.div>

            {/* Quick Card Selection Pills */}
            {searchQuery && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap gap-2 justify-center mb-8"
              >
                {sampleCards.filter(card =>
                  card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  card.issuer.toLowerCase().includes(searchQuery.toLowerCase())
                ).map(card => (
                  <button
                    key={card.id}
                    onClick={() => {
                      setSelectedCard(card);
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 glass-card rounded-full text-sm font-medium text-[#0d1221] hover:bg-white/90 transition-all"
                  >
                    {card.name}
                  </button>
                ))}
              </motion.div>
            )}

            {/* Single Large Credit Card Display */}
            <div className="flex justify-center mb-12 card-3d-container">
              <motion.div
                key={displayCard.id}
                initial={{ opacity: 0, rotateY: -180 }}
                animate={{
                  opacity: 1,
                  rotateY: 0,
                  rotateX: cardRotation.x,
                  rotateY: cardRotation.y
                }}
                transition={{
                  duration: 0.8,
                  delay: 0.5,
                  rotateX: { duration: 0.1 },
                  rotateY: { duration: 0.1 }
                }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `perspective(1000px) rotateX(${cardRotation.x}deg) rotateY(${cardRotation.y}deg)`
                }}
              >
                {/* Multiple rainbow shadow layers for depth */}
                <div className="absolute -inset-4 rainbow-gradient rounded-3xl blur-3xl opacity-40"></div>
                <div className="absolute -inset-2 bg-gradient-to-br from-red-400 via-yellow-400 to-blue-400 rounded-3xl blur-2xl opacity-30"></div>
                <div className="absolute -inset-1 bg-gradient-to-tr from-purple-400 via-pink-400 to-orange-400 rounded-3xl blur-xl opacity-20"></div>

                <div className={`relative aspect-[1.586/1] w-96 rounded-3xl shadow-2xl overflow-hidden ${
                  !displayCard.imageUrl && displayCard.isAmex
                    ? 'bg-gradient-to-br from-gray-200 via-gray-300 to-gray-400 text-gray-800'
                    : !displayCard.imageUrl ? `bg-gradient-to-br ${displayCard.gradient} text-white` : ''
                }`}
                style={{
                  boxShadow: '0 50px 100px -20px rgba(50, 50, 93, 0.25), 0 30px 60px -30px rgba(0, 0, 0, 0.3)',
                  transform: 'translateZ(50px)',
                  background: displayCard.imageUrl ? `url(${displayCard.imageUrl}) center/cover` :
                    displayCard.isAmex
                    ? 'linear-gradient(135deg, #e8e8e8 0%, #d4d4d4 25%, #c0c0c0 50%, #b8b8b8 75%, #a8a8a8 100%)'
                    : undefined
                }}>
                  {/* Card shine effect that moves on hover */}
                  <div className="card-shine rounded-3xl"></div>

                  {/* Show card details only if no image URL */}
                  {!displayCard.imageUrl ? (
                    <>
                  {/* Amex-specific metallic pattern */}
                  {displayCard.isAmex && (
                    <>
                      <div className="absolute inset-0 opacity-20">
                        <div className="absolute inset-0" style={{
                          backgroundImage: `repeating-linear-gradient(
                            90deg,
                            transparent,
                            transparent 2px,
                            rgba(255,255,255,0.3) 2px,
                            rgba(255,255,255,0.3) 4px
                          )`
                        }}></div>
                      </div>
                      <div className="absolute inset-0" style={{
                        background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 0%, transparent 50%)'
                      }}></div>
                    </>
                  )}

                  {/* Metallic texture */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/20"></div>

                  {/* Chip with 3D effect */}
                  <div className="relative z-10 w-14 h-10 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-lg mb-6 shadow-lg"
                    style={{ transform: 'translateZ(20px)' }}>
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent rounded-lg"></div>
                    {/* Chip contacts */}
                    <div className="absolute inset-2 flex flex-col justify-center gap-0.5">
                      <div className="h-0.5 bg-yellow-600/50"></div>
                      <div className="h-0.5 bg-yellow-600/50"></div>
                      <div className="h-0.5 bg-yellow-600/50"></div>
                    </div>
                  </div>

                  {/* Card Number with depth */}
                  <div className={`relative z-10 text-2xl font-bold tracking-wider mb-6 ${
                    displayCard.isAmex ? 'text-gray-700' : 'text-white'
                  }`}
                    style={{ transform: 'translateZ(15px)' }}>
                    •••• •••• •••• {displayCard.isAmex ? '3' : '4'}{displayCard.id}74
                  </div>

                  {/* Card Details with depth */}
                  <div className="relative z-10 flex justify-between items-end"
                    style={{ transform: 'translateZ(10px)' }}>
                    <div>
                      <p className={`text-xs uppercase tracking-wider ${
                        displayCard.isAmex ? 'text-gray-600' : 'text-white/70'
                      }`}>Card Holder</p>
                      <p className={`text-lg font-medium ${
                        displayCard.isAmex ? 'text-gray-800' : 'text-white'
                      }`}>YOUR NAME</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs uppercase tracking-wider ${
                        displayCard.isAmex ? 'text-gray-600' : 'text-white/70'
                      }`}>Expires</p>
                      <p className={`text-lg font-medium ${
                        displayCard.isAmex ? 'text-gray-800' : 'text-white'
                      }`}>12/29</p>
                    </div>
                  </div>

                  {/* Card Name with depth - moved to avoid overlap */}
                  <div className="absolute top-[55%] left-8 z-10"
                    style={{ transform: 'translateZ(15px)' }}>
                    <p className={`text-base font-bold ${
                      displayCard.isAmex ? 'text-gray-800' : 'text-white'
                    }`}>{displayCard.name.length > 18 ? displayCard.name.substring(0, 16) + '...' : displayCard.name}</p>
                    <p className={`text-xs ${
                      displayCard.isAmex ? 'text-gray-600' : 'text-white/80'
                    }`}>{displayCard.issuer}</p>
                  </div>

                  {/* Card Logo */}
                  <div className="absolute top-8 right-8 z-10"
                    style={{ transform: 'translateZ(15px)' }}>
                    {displayCard.isAmex ? (
                      <div className="text-right">
                        <div className="text-2xl font-bold tracking-wider text-blue-700">AMEX</div>
                        <div className="text-[8px] tracking-widest text-gray-600">MEMBER SINCE 2024</div>
                      </div>
                    ) : displayCard.issuer === 'Chase' ? (
                      <div className="text-xl font-bold opacity-80">CHASE</div>
                    ) : displayCard.issuer === 'Capital One' ? (
                      <div className="text-lg font-semibold opacity-80">CAPITAL ONE</div>
                    ) : (
                      <CreditCard className="w-12 h-12 opacity-50" />
                    )}
                  </div>

                  {/* Holographic strip for premium cards */}
                  {(displayCard.name.includes('Platinum') || displayCard.name.includes('Reserve')) && (
                    <div className="absolute top-1/2 -translate-y-1/2 right-0 w-1 h-20 bg-gradient-to-b from-purple-400 via-pink-400 to-yellow-400 opacity-60"
                      style={{ transform: 'translateZ(25px)' }}></div>
                  )}
                    </>
                  ) : null}
                </div>
              </motion.div>
            </div>

            {/* Benefits Display */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="max-w-4xl mx-auto"
            >
              <div className="glass-card rounded-3xl p-8 rainbow-shadow-xl">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left: Card Info */}
                  <div>
                    <h3 className="text-3xl font-bold text-[#0d1221] mb-2">{displayCard.name}</h3>
                    <p className="text-[#0d1221]/70 mb-6">Annual Fee: ${displayCard.annualFee}</p>

                    <div className="space-y-3">
                      {displayCard.benefits.map((benefit, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-3 rounded-2xl bg-white/50 hover:bg-white/80 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl rainbow-gradient flex items-center justify-center">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-medium text-[#0d1221]">{benefit.text}</span>
                          </div>
                          {benefit.value && (
                            <span className="font-bold text-green-600">+${benefit.value}</span>
                          )}
                        </motion.div>
                      ))}

                      <button className="w-full p-3 border-2 border-dashed border-[#0d1221]/20 rounded-2xl text-center hover:border-[#0d1221]/40 hover:bg-white/50 transition-all">
                        <span className="text-[#0d1221]/60">
                          + {displayCard.totalBenefits - 4} more benefits
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Value Summary */}
                  <div className="flex flex-col justify-center">
                    <div className="glass-card rounded-2xl p-6 text-center">
                      <p className="text-sm text-[#0d1221]/60 mb-2">Total Annual Value</p>
                      <p className="text-5xl font-bold text-gradient-rainbow mb-4">
                        ${displayCard.benefits.reduce((sum, b) => sum + (b.value || 0), 0)}
                      </p>
                      <div className="border-t border-[#0d1221]/10 pt-4">
                        <p className="text-sm text-[#0d1221]/60 mb-1">Net Value After Fee</p>
                        <p className={`text-3xl font-bold ${
                          displayCard.benefits.reduce((sum, b) => sum + (b.value || 0), 0) - displayCard.annualFee >= 0
                            ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${displayCard.benefits.reduce((sum, b) => sum + (b.value || 0), 0) - displayCard.annualFee}
                        </p>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-full mt-6 button-rainbow px-6 py-3 rounded-full text-white font-medium"
                      >
                        <span>Track This Card</span>
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-[#0d1221] mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-[#0d1221]/70">
              Powerful features to maximize every card benefit
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Bell />, title: 'Smart Alerts', desc: 'Never miss annual fees or expiring credits' },
              { icon: <TrendingUp />, title: 'Value Tracking', desc: 'See your net value after fees in real-time' },
              { icon: <Calendar />, title: 'Fee Calendar', desc: 'Track all annual fee dates in one place' },
              { icon: <Shield />, title: 'Benefit Checklist', desc: 'Check off benefits as you use them' },
              { icon: <Gift />, title: 'Credit Reminders', desc: 'Get alerts before credits expire' },
              { icon: <Zap />, title: 'Quick Search', desc: 'Find any benefit across all your cards' }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="glass-card rounded-3xl p-6 hover:scale-105 transition-all duration-300 rainbow-shadow h-full">
                  <div className="w-12 h-12 rounded-2xl rainbow-gradient flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-[#0d1221] mb-2">{feature.title}</h3>
                  <p className="text-[#0d1221]/70">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 rainbow-gradient rounded-3xl blur-xl opacity-20"></div>
            <div className="relative glass-card rounded-3xl p-12 text-center rainbow-shadow-xl">
              <h2 className="text-4xl md:text-5xl font-bold text-[#0d1221] mb-4">
                Start Maximizing Your Benefits Today
              </h2>
              <p className="text-xl text-[#0d1221]/70 mb-8">
                Join thousands who never miss a credit card benefit
              </p>
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="/app"
                className="inline-block button-rainbow px-10 py-4 rounded-full text-white font-medium text-lg"
              >
                <span className="flex items-center gap-2">
                  Start Tracking
                  <ArrowRight className="w-5 h-5" />
                </span>
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-[#0d1221]/10">
        <div className="container mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl rainbow-gradient flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-[#0d1221]">CreditCardChecklist</span>
            </div>
            <p className="text-sm text-[#0d1221]/60">
              © 2025 CreditCardChecklist. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;