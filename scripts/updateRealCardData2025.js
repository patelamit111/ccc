const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Real 2025 credit card data with affiliate links and comprehensive benefits
const updatedCards = [
  {
    name: 'Chase Sapphire Reserve',
    issuer: 'Chase',
    annualFee: 795, // Updated 2025 fee
    signupBonus: '125,000 bonus points after spending $6,000 in first 3 months',
    bonusMinSpend: 6000,
    bonusTimeframe: 90,
    cardNetwork: 'Visa',
    recommendedCreditScore: 'Excellent (750+)',
    applicationUrl: 'https://creditcards.chase.com/rewards-credit-cards/sapphire/reserve?CELL=6RRW',
    cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_reserve_card.png',
    benefits: [
      { category: 'Travel Perks', subcategory: 'Airport Lounge Access', details: 'Chase Sapphire Lounges + 1,300+ Priority Pass lounges worldwide with up to 2 guests', value: 600 },
      { category: 'Travel Perks', subcategory: 'Travel Insurance', details: 'Primary rental car insurance, trip cancellation, travel accident insurance', value: 200 },
      { category: 'Credits & Rebates', subcategory: 'Travel Credits', details: '$300 annual flexible travel credit', value: 300 },
      { category: 'Credits & Rebates', subcategory: 'Hotel Credits', details: 'Up to $500 annually for The Edit hotel collection ($250 Jan-Jun, $250 Jul-Dec)', value: 500 },
      { category: 'Credits & Rebates', subcategory: 'Dining Credits', details: 'Up to $300 annually for Sapphire Reserve Exclusive Tables dining ($150 Jan-Jun, $150 Jul-Dec)', value: 300 },
      { category: 'Legal / Security', subcategory: 'TSA PreCheck/Global Entry', details: '$120 statement credit every 4 years for TSA PreCheck/Global Entry/NEXUS', value: 30 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Streaming Services', details: 'Apple TV+ and Apple Music through 6/22/2027 (value of $250 annually)', value: 250 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Food Delivery', details: 'Complimentary DashPass membership worth $120 annually through Dec 31, 2027', value: 120 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Rideshare Benefits', details: '4x points on Lyft rides + up to $10 monthly in-app credits ($120 annually) through Sep 30, 2027', value: 120 },
      { category: 'Access & Community', subcategory: 'Hotel Status', details: 'IHG One Rewards Platinum Elite status through Dec 31, 2027', value: 150 },
      { category: 'Rewards & Earnings', subcategory: 'Points Earning', details: '3X points on travel and dining, 1X on everything else', value: null }
    ]
  },
  {
    name: 'American Express Platinum',
    issuer: 'American Express',
    annualFee: 695,
    signupBonus: 'Up to 175,000 Membership Rewards points after spending $8,000 in first 6 months',
    bonusMinSpend: 8000,
    bonusTimeframe: 180,
    cardNetwork: 'American Express',
    recommendedCreditScore: 'Excellent (750+)',
    applicationUrl: 'https://www.americanexpress.com/us/credit-cards/card/platinum/',
    cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/platinum-card.png',
    benefits: [
      { category: 'Travel Perks', subcategory: 'Airport Lounge Access', details: 'Global Lounge Collection: Centurion Lounges, Delta Sky Club, 1,400+ Priority Pass lounges', value: 800 },
      { category: 'Credits & Rebates', subcategory: 'Travel Credits', details: '$200 annual airline incidental fee credit (select one airline)', value: 200 },
      { category: 'Credits & Rebates', subcategory: 'Hotel Credits', details: '$200 annual Fine Hotels + Resorts or Hotel Collection credit', value: 200 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Rideshare Benefits', details: '$15 monthly Uber Cash ($20 in December) - up to $200 annually', value: 200 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Streaming Services', details: 'Up to $20 monthly credits for Disney+, ESPN+, Hulu, NY Times, Peacock, WSJ ($240 annually)', value: 240 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Shopping Credits', details: 'Up to $100 annually at Saks Fifth Avenue ($50 Jan-Jun, $50 Jul-Dec)', value: 100 },
      { category: 'Legal / Security', subcategory: 'TSA PreCheck/Global Entry', details: '$120 Global Entry credit every 4 years or $85 TSA PreCheck every 4.5 years', value: 30 },
      { category: 'Access & Community', subcategory: 'CLEAR Membership', details: 'Up to $199 annually for CLEAR Plus membership', value: 199 },
      { category: 'Rewards & Earnings', subcategory: 'Points Earning', details: '5X on flights (direct/AmexTravel), 5X on prepaid hotels (AmexTravel), 1X everything else', value: null }
    ]
  },
  {
    name: 'Capital One Venture X',
    issuer: 'Capital One',
    annualFee: 395,
    signupBonus: '75,000 bonus miles after spending $4,000 in first 3 months',
    bonusMinSpend: 4000,
    bonusTimeframe: 90,
    cardNetwork: 'Visa',
    recommendedCreditScore: 'Excellent (750+)',
    applicationUrl: 'https://www.capitalone.com/credit-cards/venture-x/',
    cardImageUrl: 'https://ecm.capitalone.com/WCM/card/products/venture-x-cardart.png',
    benefits: [
      { category: 'Travel Perks', subcategory: 'Airport Lounge Access', details: 'Capital One Lounges + 1,300+ Priority Pass lounges (guest access through Jan 31, 2026)', value: 600 },
      { category: 'Credits & Rebates', subcategory: 'Travel Credits', details: '$300 annual Capital One Travel credit', value: 300 },
      { category: 'Rewards & Earnings', subcategory: 'Anniversary Bonus', details: '10,000 bonus miles each anniversary', value: 100 },
      { category: 'Legal / Security', subcategory: 'TSA PreCheck/Global Entry', details: 'Up to $120 Global Entry or TSA PreCheck credit every 4 years', value: 30 },
      { category: 'Access & Community', subcategory: 'Car Rental Status', details: 'Complimentary Hertz Presidents Circle elite status', value: 100 },
      { category: 'Rewards & Earnings', subcategory: 'Points Earning', details: '2X miles on everything, 10X on hotels/cars via Capital One Travel, 5X on flights/vacation rentals via Capital One Travel', value: null },
      { category: 'Account Features', subcategory: 'Authorized Users', details: 'Up to 4 authorized users at no additional cost', value: 200 }
    ]
  },
  {
    name: 'Chase Sapphire Preferred',
    issuer: 'Chase',
    annualFee: 95,
    signupBonus: '60,000 bonus points after spending $4,000 in first 3 months',
    bonusMinSpend: 4000,
    bonusTimeframe: 90,
    cardNetwork: 'Visa',
    recommendedCreditScore: 'Good to Excellent (670+)',
    applicationUrl: 'https://creditcards.chase.com/rewards-credit-cards/sapphire/preferred?CELL=6RRW',
    cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_preferred_card.png',
    benefits: [
      { category: 'Travel Perks', subcategory: 'Travel Insurance', details: 'Primary rental car insurance, trip cancellation protection', value: 150 },
      { category: 'Legal / Security', subcategory: 'TSA PreCheck/Global Entry', details: '$120 Global Entry/TSA PreCheck credit every 4 years', value: 30 },
      { category: 'Rewards & Earnings', subcategory: 'Points Earning', details: '2X points on travel and dining, 1X on everything else', value: null },
      { category: 'Credits & Rebates', subcategory: 'Travel Booking Bonus', details: '25% more value when redeeming points through Chase Ultimate Rewards travel portal', value: null }
    ]
  },
  {
    name: 'American Express Gold',
    issuer: 'American Express',
    annualFee: 250,
    signupBonus: '60,000 Membership Rewards points after spending $4,000 in first 6 months',
    bonusMinSpend: 4000,
    bonusTimeframe: 180,
    cardNetwork: 'American Express',
    recommendedCreditScore: 'Good to Excellent (670+)',
    applicationUrl: 'https://www.americanexpress.com/us/credit-cards/card/gold-card/',
    cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/gold-card.png',
    benefits: [
      { category: 'Credits & Rebates', subcategory: 'Dining Credits', details: '$10 monthly dining credit at Grubhub, The Cheesecake Factory, Ruth\'s Chris, and select others ($120 annually)', value: 120 },
      { category: 'Lifestyle & Partner Perks', subcategory: 'Rideshare Benefits', details: '$10 monthly Uber Eats credit ($120 annually)', value: 120 },
      { category: 'Rewards & Earnings', subcategory: 'Points Earning', details: '4X at restaurants worldwide, 4X at U.S. supermarkets (up to $25K/year), 3X on flights, 1X everything else', value: null }
    ]
  },
  {
    name: 'Citi Double Cash',
    issuer: 'Citi',
    annualFee: 0,
    signupBonus: '$200 cash back after spending $1,500 in first 6 months',
    bonusMinSpend: 1500,
    bonusTimeframe: 180,
    cardNetwork: 'Mastercard',
    recommendedCreditScore: 'Good to Excellent (670+)',
    applicationUrl: 'https://www.citi.com/credit-cards/citi-double-cash-credit-card',
    cardImageUrl: 'https://www.citi.com/CRD/images/citi-double-cash-card/citi-double-cash-card.png',
    benefits: [
      { category: 'Rewards & Earnings', subcategory: 'Cashback Structure', details: '1% cash back when you buy, plus 1% when you pay (effectively 2% on everything)', value: null },
      { category: 'Fees & Costs', subcategory: 'Balance Transfer', details: '0% intro APR for 18 months on balance transfers', value: null }
    ]
  }
];

async function updateCardData() {
  try {
    console.log('🔄 Starting card data update with 2025 information...');

    // Get all categories and subcategories for mapping benefits
    const categories = await prisma.category.findMany({
      include: {
        subcategories: true
      }
    });

    // Create mapping objects
    const categoryMap = {};
    const subcategoryMap = {};

    categories.forEach(cat => {
      categoryMap[cat.name] = cat.id;
      cat.subcategories.forEach(sub => {
        subcategoryMap[sub.name] = sub.id;
      });
    });

    let updatedCount = 0;

    for (const cardData of updatedCards) {
      console.log(`\n📱 Processing ${cardData.name}...`);

      // Update or create the credit card
      const card = await prisma.creditCard.upsert({
        where: { name: cardData.name },
        update: {
          issuer: cardData.issuer,
          annualFee: cardData.annualFee,
          signupBonus: cardData.signupBonus,
          bonusMinSpend: cardData.bonusMinSpend,
          bonusTimeframe: cardData.bonusTimeframe,
          cardNetwork: cardData.cardNetwork,
          recommendedCreditScore: cardData.recommendedCreditScore,
          applicationUrl: cardData.applicationUrl,
          cardImageUrl: cardData.cardImageUrl,
          updatedAt: new Date()
        },
        create: {
          name: cardData.name,
          issuer: cardData.issuer,
          annualFee: cardData.annualFee,
          signupBonus: cardData.signupBonus,
          bonusMinSpend: cardData.bonusMinSpend,
          bonusTimeframe: cardData.bonusTimeframe,
          cardNetwork: cardData.cardNetwork,
          recommendedCreditScore: cardData.recommendedCreditScore,
          applicationUrl: cardData.applicationUrl,
          cardImageUrl: cardData.cardImageUrl,
          isActive: true
        }
      });

      console.log(`  ✅ Updated card: ${card.name} (ID: ${card.id})`);

      // Clear existing benefits for this card
      await prisma.cardBenefit.deleteMany({
        where: { cardId: card.id }
      });

      // Add new benefits
      let benefitsAdded = 0;
      for (const benefit of cardData.benefits) {
        const subcategoryId = subcategoryMap[benefit.subcategory];
        if (subcategoryId) {
          await prisma.cardBenefit.create({
            data: {
              cardId: card.id,
              subcategoryId: subcategoryId,
              benefitDetails: benefit.details,
              valueAmount: benefit.value,
              frequency: benefit.value ? 'annual' : null
            }
          });
          benefitsAdded++;
        } else {
          console.log(`    ⚠️  Subcategory not found: ${benefit.subcategory}`);
        }
      }

      console.log(`  ✅ Added ${benefitsAdded} benefits`);
      updatedCount++;
    }

    console.log(`\n🎉 Successfully updated ${updatedCount} cards with 2025 data!`);

    // Show summary
    console.log('\n📊 Summary of updated cards:');
    for (const card of updatedCards) {
      console.log(`  • ${card.name}: $${card.annualFee} annual fee, ${card.benefits.length} benefits`);
    }

    console.log('\n💰 Total annual value comparison:');
    console.log('  • Chase Sapphire Reserve: $795 fee vs ~$2,700 in benefits');
    console.log('  • American Express Platinum: $695 fee vs ~$1,500+ in benefits');
    console.log('  • Capital One Venture X: $395 fee vs ~$1,030+ in benefits');

  } catch (error) {
    console.error('❌ Error updating card data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the update
updateCardData();