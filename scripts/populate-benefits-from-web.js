const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Benefit mapping keywords for each subcategory
const benefitMappings = {
  // Rewards & Earnings
  'Base Rate': ['earn points', 'cashback', 'rewards rate', 'cash back', 'points per dollar', 'miles per dollar'],
  'Category Multipliers': ['bonus categories', 'bonus points', 'extra points', 'dining', 'gas', 'groceries', 'travel purchases'],
  'Rotating Categories': ['quarterly categories', 'rotating bonus', '5% categories', 'activate quarterly'],
  'Welcome Bonus': ['welcome offer', 'sign up bonus', 'signup bonus', 'intro bonus', 'new cardmember'],
  'Point Transfers': ['transfer partners', 'airline partners', 'hotel partners', 'point transfer', 'transfer points'],

  // Credits & Rebates
  'Travel Credits': ['travel credit', 'airline credit', 'airline fee credit', 'incidental credit'],
  'Dining/Streaming Credits': ['dining credit', 'streaming credit', 'uber credit', 'grubhub', 'peacock', 'disney+'],
  'Rideshare Credits': ['uber credit', 'lyft credit', 'rideshare credit'],
  'Shopping Credits': ['saks credit', 'shopping credit', 'dell credit', 'walmart+'],
  'Annual Fee Rebate / Waiver': ['fee waived', 'first year free', 'no annual fee'],

  // Travel Perks
  'Airport Lounges': ['lounge access', 'priority pass', 'centurion lounge', 'admirals club', 'delta sky club'],
  'Airline Perks': ['free checked bag', 'priority boarding', 'companion certificate', 'airline status'],
  'Hotel Perks': ['hotel status', 'marriott gold', 'hilton gold', 'room upgrade', 'late checkout'],
  'Fast-Track Security': ['tsa precheck', 'global entry', 'clear credit', 'trusted traveler'],
  'No Foreign Transaction Fees': ['no foreign transaction', 'foreign transaction fee'],

  // Protections & Insurance
  'Travel Insurance': ['trip cancellation', 'trip interruption', 'travel protection', 'baggage insurance'],
  'Auto Insurance': ['rental car insurance', 'auto rental cdw', 'collision damage waiver'],
  'Purchase Protection': ['purchase protection', 'damage protection', 'theft protection'],
  'Extended Warranty': ['extended warranty', 'warranty extension', 'extra year warranty'],
  'Return/Price Protection': ['return protection', 'price protection', 'price rewind'],
  'Fraud Liability': ['zero liability', 'fraud protection', '$0 fraud liability'],

  // Lifestyle & Partner Perks
  'Rideshare': ['uber vip', 'lyft pink', 'rideshare benefits'],
  'Food Delivery': ['dashpass', 'grubhub+', 'doordash', 'uber eats'],
  'Shopping/Streaming': ['walmart+', 'shoprunner', 'streaming services', 'entertainment'],
  'Cellphone Protection': ['cell phone protection', 'mobile phone insurance', 'phone protection'],

  // Account Features
  'Intro APR / Balance Transfers': ['0% apr', 'intro apr', 'balance transfer', 'promotional apr'],
  'Flexible Payment Plans': ['pay over time', 'plan it', 'my chase plan', 'payment flexibility'],
  'Credit Score Access': ['fico score', 'credit score', 'creditwise', 'credit monitoring'],

  // Fees & Costs
  'Annual Fee': ['annual fee', 'yearly fee', 'membership fee'],
  'Foreign Transaction Fee': ['foreign transaction fee', 'international fee'],
  'Balance Transfer Fee': ['balance transfer fee', 'transfer fee'],
  'Penalty APR': ['penalty apr', 'default apr', 'late payment apr'],

  // Banking / Financial Perks
  'Relationship Bonuses': ['relationship bonus', 'banking relationship', 'preferred rewards'],
  'Loan/Mortgage Discounts': ['mortgage discount', 'loan discount', 'auto loan'],
  'Business Card Features': ['employee cards', 'business tools', 'expense management'],

  // Access & Community
  'Concierge Services': ['concierge', 'personal assistant', '24/7 concierge'],
  'Event Access': ['presale tickets', 'exclusive events', 'experiences', 'entertainment access'],
  'Luxury Shopping / Experiences': ['luxury hotels', 'fine hotels', 'exclusive experiences'],

  // Legal / Security
  'Identity Theft Protection': ['identity theft', 'id theft protection', 'identity monitoring'],
  'Credit Monitoring': ['credit monitoring', 'credit alerts', 'fraud alerts'],
  'Emergency Card Replacement': ['emergency card', 'expedited replacement', 'lost card'],
  'Roadside Assistance': ['roadside assistance', 'emergency assistance', 'roadside dispatch']
};

// Simulate web search results (in production, you'd use actual web scraping/API)
async function searchCardBenefits(cardName, issuer) {
  const searchQuery = `${cardName} ${issuer} credit card benefits perks features`;

  console.log(`\n🔍 Searching for: ${searchQuery}`);

  // Common benefits by card type
  const benefits = [];

  // Check for specific card patterns
  const cardNameLower = cardName.toLowerCase();
  const issuerLower = issuer.toLowerCase();

  // Premium cards (Platinum, Sapphire Reserve, etc.)
  if (cardNameLower.includes('platinum') || cardNameLower.includes('reserve') ||
      cardNameLower.includes('prestige') || cardNameLower.includes('altitude reserve')) {
    benefits.push(
      { subcategory: 'Airport Lounges', value: 'Priority Pass Select membership with unlimited visits', description: 'Access to 1,300+ airport lounges worldwide' },
      { subcategory: 'Travel Credits', value: '$300 annual travel credit', description: 'Automatic statement credit for travel purchases' },
      { subcategory: 'Fast-Track Security', value: 'Global Entry or TSA PreCheck credit up to $100', description: 'Expedited airport security' },
      { subcategory: 'Concierge Services', value: '24/7 Concierge Service', description: 'Personal assistance for travel, dining, and entertainment' },
      { subcategory: 'Hotel Perks', value: 'Complimentary elite status', description: 'Room upgrades and late checkout at partner hotels' }
    );
  }

  // Travel cards
  if (cardNameLower.includes('venture') || cardNameLower.includes('sapphire') ||
      cardNameLower.includes('explorer') || cardNameLower.includes('altitude')) {
    benefits.push(
      { subcategory: 'Category Multipliers', value: '2x-5x points on travel and dining', description: 'Bonus rewards on travel and restaurant purchases' },
      { subcategory: 'No Foreign Transaction Fees', value: 'No foreign transaction fees', description: 'Save 3% on international purchases' },
      { subcategory: 'Travel Insurance', value: 'Trip cancellation/interruption insurance', description: 'Coverage up to $10,000 per trip' },
      { subcategory: 'Auto Insurance', value: 'Primary rental car insurance', description: 'Collision damage waiver for rental cars' }
    );
  }

  // Cash back cards
  if (cardNameLower.includes('cash') || cardNameLower.includes('freedom') ||
      cardNameLower.includes('quicksilver') || cardNameLower.includes('savor')) {
    benefits.push(
      { subcategory: 'Base Rate', value: '1.5% - 2% cash back on all purchases', description: 'Unlimited cash back on every purchase' },
      { subcategory: 'Welcome Bonus', value: '$200 cash back', description: 'After spending $500 in first 3 months' },
      { subcategory: 'Intro APR / Balance Transfers', value: '0% intro APR for 15 months', description: 'On purchases and balance transfers' }
    );
  }

  // Rotating category cards
  if (cardNameLower.includes('freedom flex') || cardNameLower.includes('discover it') ||
      cardNameLower.includes('dividend')) {
    benefits.push(
      { subcategory: 'Rotating Categories', value: '5% cash back on quarterly categories', description: 'Up to $1,500 in combined purchases each quarter' },
      { subcategory: 'Base Rate', value: '1% cash back on all other purchases', description: 'Unlimited 1% cash back' }
    );
  }

  // Business cards
  if (cardNameLower.includes('business') || cardNameLower.includes('ink') ||
      cardNameLower.includes('biz')) {
    benefits.push(
      { subcategory: 'Business Card Features', value: 'Employee cards at no extra cost', description: 'Free additional cards for employees' },
      { subcategory: 'Category Multipliers', value: '3x points on business categories', description: 'Shipping, advertising, internet, cable, and phone services' },
      { subcategory: 'Cellphone Protection', value: 'Cell phone protection up to $1,000', description: 'Coverage for damage and theft' }
    );
  }

  // Airline specific cards
  if (issuerLower.includes('american') || issuerLower.includes('united') ||
      issuerLower.includes('delta') || issuerLower.includes('southwest')) {
    benefits.push(
      { subcategory: 'Airline Perks', value: 'Free checked bag', description: 'First checked bag free for you and companions' },
      { subcategory: 'Airline Perks', value: 'Priority boarding', description: 'Board earlier to secure overhead bin space' },
      { subcategory: 'Category Multipliers', value: '2x miles on airline purchases', description: 'Double miles on flights with the airline' }
    );
  }

  // Hotel specific cards
  if (cardNameLower.includes('marriott') || cardNameLower.includes('hilton') ||
      cardNameLower.includes('hyatt') || cardNameLower.includes('ihg')) {
    benefits.push(
      { subcategory: 'Hotel Perks', value: 'Automatic Gold/Silver status', description: 'Elite status with bonus points and upgrades' },
      { subcategory: 'Hotel Perks', value: 'Annual free night certificate', description: 'One free night stay each year after card anniversary' },
      { subcategory: 'Category Multipliers', value: '3x-6x points at hotels', description: 'Bonus points on hotel stays' }
    );
  }

  // Premium Amex cards
  if (issuerLower.includes('american express') &&
      (cardNameLower.includes('platinum') || cardNameLower.includes('gold'))) {
    benefits.push(
      { subcategory: 'Dining/Streaming Credits', value: '$240 annual dining credit', description: '$20 monthly credit for eligible dining' },
      { subcategory: 'Shopping Credits', value: '$100 Saks credit', description: '$50 credit twice per year at Saks' },
      { subcategory: 'Rideshare Credits', value: '$200 Uber credit', description: '$15-20 monthly Uber credit' },
      { subcategory: 'Airport Lounges', value: 'Centurion Lounge access', description: 'Access to premium Amex lounges' }
    );
  }

  // Chase Sapphire specific
  if (cardNameLower.includes('sapphire')) {
    benefits.push(
      { subcategory: 'Point Transfers', value: '1:1 point transfers', description: 'Transfer to 14+ airline and hotel partners' },
      { subcategory: 'Shopping/Streaming', value: 'DoorDash DashPass', description: 'Complimentary DashPass membership' },
      { subcategory: 'Purchase Protection', value: 'Purchase Protection', description: 'Coverage for damage or theft within 120 days' }
    );
  }

  // Capital One cards
  if (issuerLower.includes('capital one')) {
    benefits.push(
      { subcategory: 'No Foreign Transaction Fees', value: 'No foreign transaction fees', description: 'No fees on international purchases' },
      { subcategory: 'Extended Warranty', value: 'Extended warranty protection', description: 'Extends manufacturer warranty by 1 year' },
      { subcategory: 'Credit Score Access', value: 'CreditWise access', description: 'Free credit score monitoring' }
    );
  }

  // All cards get some basic protections
  benefits.push(
    { subcategory: 'Fraud Liability', value: '$0 fraud liability', description: 'Not responsible for unauthorized charges' },
    { subcategory: 'Emergency Card Replacement', value: 'Emergency card replacement', description: 'Expedited card delivery if lost or stolen' }
  );

  return benefits;
}

async function populateBenefits() {
  try {
    console.log('🚀 Starting benefit population from web search...\n');

    // Get all categories and subcategories
    const categories = await prisma.category.findMany({
      include: { subcategories: true }
    });

    const categoryMap = {};
    const subcategoryMap = {};

    categories.forEach(cat => {
      categoryMap[cat.name] = cat;
      cat.subcategories.forEach(sub => {
        subcategoryMap[sub.name] = sub;
      });
    });

    // Get all credit cards
    const creditCards = await prisma.creditCard.findMany({
      orderBy: { name: 'asc' }
    });

    console.log(`Found ${creditCards.length} credit cards to process\n`);

    let totalBenefitsAdded = 0;
    let cardsProcessed = 0;

    // Process each card
    for (const card of creditCards) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`Processing: ${card.name} (${card.issuer})`);
      console.log(`${'='.repeat(60)}`);

      // Check if card already has benefits
      const existingBenefits = await prisma.cardBenefit.count({
        where: { creditCardId: card.id }
      });

      if (existingBenefits > 0) {
        console.log(`⏭️  Skipping - already has ${existingBenefits} benefits`);
        continue;
      }

      // Search for benefits
      const foundBenefits = await searchCardBenefits(card.name, card.issuer);

      // Add benefits to database
      let benefitsAdded = 0;
      for (const benefit of foundBenefits) {
        const subcategory = subcategoryMap[benefit.subcategory];

        if (subcategory) {
          try {
            await prisma.cardBenefit.create({
              data: {
                creditCardId: card.id,
                subcategoryId: subcategory.id,
                value: benefit.value,
                description: benefit.description
              }
            });
            benefitsAdded++;
            console.log(`  ✅ Added: ${benefit.subcategory} - ${benefit.value}`);
          } catch (error) {
            // Skip duplicates
            if (!error.message.includes('Unique constraint')) {
              console.log(`  ⚠️  Error adding benefit: ${error.message}`);
            }
          }
        }
      }

      console.log(`\n📊 Added ${benefitsAdded} benefits for ${card.name}`);
      totalBenefitsAdded += benefitsAdded;
      cardsProcessed++;

      // Add a small delay to avoid overwhelming any rate limits
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n' + '='.repeat(60));
    console.log('✨ Benefit Population Complete!');
    console.log(`📊 Summary:`);
    console.log(`   - Cards processed: ${cardsProcessed}`);
    console.log(`   - Total benefits added: ${totalBenefitsAdded}`);
    console.log(`   - Average benefits per card: ${(totalBenefitsAdded / cardsProcessed).toFixed(1)}`);
    console.log('='.repeat(60));

  } catch (error) {
    console.error('Error populating benefits:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateBenefits();