const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function addMoreCards() {
  console.log('🌱 Adding more credit cards...');

  const additionalCards = [
    {
      name: 'Chase Sapphire Preferred',
      issuer: 'Chase',
      annualFee: 95,
      cardNetwork: 'Visa',
      cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_preferred_card.png',
      signupBonus: '60,000 points after $4,000 spend in 3 months',
      bonusMinSpend: 4000,
      bonusTimeframe: 90,
      recommendedCreditScore: '670-850'
    },
    {
      name: 'American Express Gold',
      issuer: 'American Express',
      annualFee: 250,
      cardNetwork: 'Amex',
      cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/gold-card.png',
      signupBonus: '60,000 points after $4,000 spend in 6 months',
      bonusMinSpend: 4000,
      bonusTimeframe: 180,
      recommendedCreditScore: '670-850'
    },
    {
      name: 'Capital One SavorOne',
      issuer: 'Capital One',
      annualFee: 0,
      cardNetwork: 'Mastercard',
      cardImageUrl: 'https://ecm.capitalone.com/WCM/card/products/savorone-cardart.png',
      signupBonus: '$200 cash back after $500 spend in 3 months',
      bonusMinSpend: 500,
      bonusTimeframe: 90,
      recommendedCreditScore: '660-850'
    },
    {
      name: 'Discover it Cash Back',
      issuer: 'Discover',
      annualFee: 0,
      cardNetwork: 'Discover',
      cardImageUrl: 'https://www.discover.com/content/dam/discover/en_us/credit-cards/card-acquisitions/grey-redesign/global/images/cardart/cardart-chrome-mobile.png',
      signupBonus: 'Cashback Match for first year',
      bonusMinSpend: 0,
      bonusTimeframe: 365,
      recommendedCreditScore: '670-850'
    },
    {
      name: 'Wells Fargo Active Cash',
      issuer: 'Wells Fargo',
      annualFee: 0,
      cardNetwork: 'Visa',
      cardImageUrl: 'https://www.wellsfargo.com/assets/images/credit-cards/active-cash-card.png',
      signupBonus: '$200 cash rewards after $500 spend in 3 months',
      bonusMinSpend: 500,
      bonusTimeframe: 90,
      recommendedCreditScore: '660-850'
    },
    {
      name: 'Bank of America Premium Rewards',
      issuer: 'Bank of America',
      annualFee: 95,
      cardNetwork: 'Visa',
      cardImageUrl: 'https://www.bankofamerica.com/content/images/ContextualSiteGraphics/CreditCardArt/en_US/Approved/22Q4_CC_PremiumRewards_VSig_Test.png',
      signupBonus: '60,000 points after $4,000 spend in 90 days',
      bonusMinSpend: 4000,
      bonusTimeframe: 90,
      recommendedCreditScore: '750-850'
    },
    {
      name: 'Marriott Bonvoy Boundless',
      issuer: 'Chase',
      annualFee: 95,
      cardNetwork: 'Visa',
      cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/marriott_bonvoy_boundless_card.png',
      signupBonus: '3 Free Nights after $3,000 spend in 3 months',
      bonusMinSpend: 3000,
      bonusTimeframe: 90,
      recommendedCreditScore: '670-850'
    },
    {
      name: 'United Explorer Card',
      issuer: 'Chase',
      annualFee: 0,  // First year, then $95
      cardNetwork: 'Visa',
      cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/united_explorer_card.png',
      signupBonus: '60,000 miles after $3,000 spend in 3 months',
      bonusMinSpend: 3000,
      bonusTimeframe: 90,
      recommendedCreditScore: '670-850'
    }
  ];

  try {
    for (const cardData of additionalCards) {
      const existing = await prisma.creditCard.findUnique({
        where: { name: cardData.name }
      });

      if (!existing) {
        const card = await prisma.creditCard.create({
          data: cardData
        });
        console.log(`💳 Created credit card: ${card.name}`);
      } else {
        console.log(`⏭️  Skipping ${cardData.name} (already exists)`);
      }
    }

    console.log('✨ Additional cards added successfully!');
  } catch (error) {
    console.error('❌ Error adding cards:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addMoreCards();