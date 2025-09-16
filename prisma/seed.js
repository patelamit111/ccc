const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// Category emojis and colors
const categoryData = {
  'Rewards & Earnings': { emoji: '💰', color: '#10B981' },
  'Credits & Rebates': { emoji: '💳', color: '#8B5CF6' },
  'Travel Perks': { emoji: '✈️', color: '#3B82F6' },
  'Protections & Insurance': { emoji: '🛡️', color: '#EF4444' },
  'Lifestyle & Partner Perks': { emoji: '🌟', color: '#F59E0B' },
  'Account Features': { emoji: '⚙️', color: '#6B7280' },
  'Fees & Costs': { emoji: '💸', color: '#DC2626' },
  'Banking / Financial Perks': { emoji: '🏦', color: '#059669' },
  'Access & Community': { emoji: '🎭', color: '#7C3AED' },
  'Legal / Security': { emoji: '🔒', color: '#1F2937' }
};

// Subcategory emojis
const subcategoryEmojis = {
  // Rewards & Earnings
  'Base Rate': '💵',
  'Category Multipliers': '✖️',
  'Rotating Categories': '🔄',
  'Welcome Bonus': '🎁',
  'Point Transfers': '➡️',

  // Credits & Rebates
  'Travel Credits': '🧳',
  'Dining/Streaming Credits': '🍿',
  'Rideshare Credits': '🚗',
  'Shopping Credits': '🛒',
  'Annual Fee Rebate / Waiver': '💰',

  // Travel Perks
  'Airport Lounges': '🛋️',
  'Airline Perks': '🛫',
  'Hotel Perks': '🏨',
  'Fast-Track Security': '⚡',
  'No Foreign Transaction Fees': '🌍',

  // Protections & Insurance
  'Travel Insurance': '🌴',
  'Auto Insurance': '🚗',
  'Purchase Protection': '📦',
  'Extended Warranty': '🔧',
  'Return/Price Protection': '↩️',
  'Fraud Liability': '🚫',

  // Lifestyle & Partner Perks
  'Rideshare': '🚕',
  'Food Delivery': '🍕',
  'Shopping/Streaming': '📺',
  'Cellphone Protection': '📱',

  // Account Features
  'Intro APR / Balance Transfers': '0️⃣',
  'Flexible Payment Plans': '📊',
  'Credit Score Access': '📈',

  // Fees & Costs
  'Annual Fee': '💳',
  'Foreign Transaction Fee': '💱',
  'Balance Transfer Fee': '↔️',
  'Penalty APR': '⚠️',

  // Banking / Financial Perks
  'Relationship Bonuses': '🤝',
  'Loan/Mortgage Discounts': '🏠',
  'Business Card Features': '💼',

  // Access & Community
  'Concierge Services': '🎩',
  'Event Access': '🎫',
  'Luxury Shopping / Experiences': '💎',

  // Legal / Security
  'Identity Theft Protection': '🆔',
  'Credit Monitoring': '👁️',
  'Emergency Card Replacement': '🆘',
  'Roadside Assistance': '🛠️'
};

async function parseCategories() {
  const content = fs.readFileSync(path.join(__dirname, '..', 'categories.md'), 'utf-8');
  const lines = content.split('\n');

  const categories = [];
  let currentCategory = null;
  let currentSubcategories = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Check if it's a category (numbered item)
    const categoryMatch = trimmed.match(/^\d+\.\s+(.+)/);
    if (categoryMatch) {
      // Save previous category if exists
      if (currentCategory) {
        categories.push({
          name: currentCategory,
          subcategories: currentSubcategories
        });
      }

      currentCategory = categoryMatch[1];
      currentSubcategories = [];
    }

    // Check if it's a subcategory (bullet point)
    const subcategoryMatch = trimmed.match(/^•\s+(.+)/);
    if (subcategoryMatch) {
      // Extract the main subcategory name (before parentheses)
      let subcategoryName = subcategoryMatch[1];
      const parenMatch = subcategoryName.match(/^([^(]+)(\s*\(.+\))?$/);
      if (parenMatch) {
        subcategoryName = parenMatch[1].trim();
      }
      currentSubcategories.push(subcategoryName);
    }
  }

  // Save last category
  if (currentCategory) {
    categories.push({
      name: currentCategory,
      subcategories: currentSubcategories
    });
  }

  return categories;
}

async function seed() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.cardBenefit.deleteMany();
  await prisma.userCard.deleteMany();
  await prisma.user.deleteMany();
  await prisma.creditCard.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();

  console.log('🗑️  Cleared existing data');

  // Parse categories from file
  const categories = await parseCategories();

  // Create categories and subcategories
  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i];
    const catData = categoryData[cat.name] || { emoji: '📌', color: '#6B7280' };

    const category = await prisma.category.create({
      data: {
        name: cat.name,
        emoji: catData.emoji,
        colorHex: catData.color,
        sortOrder: i,
        description: `Benefits related to ${cat.name.toLowerCase()}`
      }
    });

    console.log(`✅ Created category: ${catData.emoji} ${cat.name}`);

    // Create subcategories
    for (let j = 0; j < cat.subcategories.length; j++) {
      const subName = cat.subcategories[j];
      const emoji = subcategoryEmojis[subName] || '•';

      await prisma.subcategory.create({
        data: {
          categoryId: category.id,
          name: subName,
          emoji: emoji,
          sortOrder: j
        }
      });

      console.log(`   ${emoji} Added subcategory: ${subName}`);
    }
  }

  // Add some sample credit cards with images
  const sampleCards = [
    {
      name: 'Chase Sapphire Reserve',
      issuer: 'Chase',
      annualFee: 550,
      cardNetwork: 'Visa',
      cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_reserve_card.png',
      signupBonus: '60,000 points after $4,000 spend in 3 months',
      bonusMinSpend: 4000,
      bonusTimeframe: 90,
      recommendedCreditScore: '720-850'
    },
    {
      name: 'American Express Platinum',
      issuer: 'American Express',
      annualFee: 695,
      cardNetwork: 'Amex',
      cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/platinum-card.png',
      signupBonus: '80,000 points after $6,000 spend in 6 months',
      bonusMinSpend: 6000,
      bonusTimeframe: 180,
      recommendedCreditScore: '700-850'
    },
    {
      name: 'Capital One Venture X',
      issuer: 'Capital One',
      annualFee: 395,
      cardNetwork: 'Visa',
      cardImageUrl: 'https://ecm.capitalone.com/WCM/card/products/venture-x-cardart.png',
      signupBonus: '75,000 miles after $4,000 spend in 3 months',
      bonusMinSpend: 4000,
      bonusTimeframe: 90,
      recommendedCreditScore: '700-850'
    },
    {
      name: 'Citi Double Cash',
      issuer: 'Citi',
      annualFee: 0,
      cardNetwork: 'Mastercard',
      cardImageUrl: 'https://www.citi.com/CRD/images/citi-double-cash/citi-double-cash-card-498x316.png',
      signupBonus: '$200 cash back after $1,500 spend in 3 months',
      bonusMinSpend: 1500,
      bonusTimeframe: 90,
      recommendedCreditScore: '680-850'
    }
  ];

  for (const cardData of sampleCards) {
    const card = await prisma.creditCard.create({
      data: cardData
    });
    console.log(`💳 Created credit card: ${card.name}`);
  }

  console.log('✨ Seed completed successfully!');
}

seed()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });