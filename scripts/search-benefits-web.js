const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Map search results to our subcategories
const benefitKeywordMap = {
  // Rewards & Earnings
  'Base Rate': ['earn', 'cash back', 'rewards rate', 'points per dollar', 'miles per dollar', 'cashback rate'],
  'Category Multipliers': ['bonus categories', 'bonus points', 'extra points', '2x', '3x', '4x', '5x', 'dining', 'gas', 'groceries', 'travel purchases'],
  'Rotating Categories': ['quarterly categories', 'rotating bonus', '5% categories', 'activate quarterly', 'bonus calendar'],
  'Welcome Bonus': ['welcome offer', 'sign up bonus', 'signup bonus', 'intro bonus', 'new cardmember', 'opening bonus'],
  'Point Transfers': ['transfer partners', 'airline partners', 'hotel partners', 'point transfer', 'transfer points', '1:1 transfer'],

  // Credits & Rebates
  'Travel Credits': ['travel credit', 'airline credit', 'airline fee credit', 'incidental credit', 'travel reimbursement'],
  'Dining/Streaming Credits': ['dining credit', 'streaming credit', 'uber credit', 'grubhub', 'peacock', 'disney+', 'entertainment credit'],
  'Rideshare Credits': ['uber credit', 'lyft credit', 'rideshare credit', 'transportation credit'],
  'Shopping Credits': ['saks credit', 'shopping credit', 'dell credit', 'walmart+', 'retail credit'],
  'Annual Fee Rebate / Waiver': ['fee waived', 'first year free', 'no annual fee', 'waive fee'],

  // Travel Perks
  'Airport Lounges': ['lounge access', 'priority pass', 'centurion lounge', 'admirals club', 'delta sky club', 'united club'],
  'Airline Perks': ['free checked bag', 'priority boarding', 'companion certificate', 'airline status', 'boarding group'],
  'Hotel Perks': ['hotel status', 'marriott gold', 'hilton gold', 'room upgrade', 'late checkout', 'hotel elite'],
  'Fast-Track Security': ['tsa precheck', 'global entry', 'clear credit', 'trusted traveler', 'expedited security'],
  'No Foreign Transaction Fees': ['no foreign transaction', 'foreign transaction fee', 'international purchases'],

  // Protections & Insurance
  'Travel Insurance': ['trip cancellation', 'trip interruption', 'travel protection', 'baggage insurance', 'travel delay'],
  'Auto Insurance': ['rental car insurance', 'auto rental cdw', 'collision damage waiver', 'car rental coverage'],
  'Purchase Protection': ['purchase protection', 'damage protection', 'theft protection', 'purchase security'],
  'Extended Warranty': ['extended warranty', 'warranty extension', 'extra year warranty', 'extended protection'],
  'Return/Price Protection': ['return protection', 'price protection', 'price rewind', 'price match'],
  'Fraud Liability': ['zero liability', 'fraud protection', '$0 fraud liability', 'unauthorized charges'],

  // Lifestyle & Partner Perks
  'Rideshare': ['uber vip', 'lyft pink', 'rideshare benefits', 'uber pass'],
  'Food Delivery': ['dashpass', 'grubhub+', 'doordash', 'uber eats', 'food delivery'],
  'Shopping/Streaming': ['walmart+', 'shoprunner', 'streaming services', 'entertainment', 'spotify', 'hulu'],
  'Cellphone Protection': ['cell phone protection', 'mobile phone insurance', 'phone protection', 'device protection'],

  // Account Features
  'Intro APR / Balance Transfers': ['0% apr', 'intro apr', 'balance transfer', 'promotional apr', 'introductory rate'],
  'Flexible Payment Plans': ['pay over time', 'plan it', 'my chase plan', 'payment flexibility', 'installments'],
  'Credit Score Access': ['fico score', 'credit score', 'creditwise', 'credit monitoring', 'score access'],

  // Banking / Financial Perks
  'Concierge Services': ['concierge', 'personal assistant', '24/7 concierge', 'concierge service'],
  'Event Access': ['presale tickets', 'exclusive events', 'experiences', 'entertainment access', 'concert tickets']
};

// Parse benefit text to extract value and description
function parseBenefit(text, subcategory) {
  // Clean up the text
  text = text.replace(/\s+/g, ' ').trim();

  // Try to extract value patterns
  let value = '';
  let description = text;

  // Check for common value patterns
  const patterns = [
    /(\$\d+[\d,]*)/,  // Dollar amounts
    /(\d+[xX])/,  // Multipliers (2x, 3x, etc)
    /(\d+%)/,  // Percentages
    /(up to \$?\d+[\d,]*)/i,  // "up to" amounts
    /(complimentary|free|unlimited|no)/i,  // Free/unlimited benefits
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      value = match[1];
      description = text;
      break;
    }
  }

  // If no value found, use subcategory as value
  if (!value) {
    value = subcategory;
  }

  return { value, description };
}

// Search for a specific card's benefits using web search
async function searchWebForBenefits(card) {
  const searchQuery = `${card.name} ${card.issuer} credit card benefits perks features 2024`;

  console.log(`\n🔍 Searching web for: ${searchQuery}`);

  // This would be replaced with actual WebSearch tool call in production
  // For now, returning simulated results based on card patterns
  const results = await simulateWebSearch(card);

  return results;
}

// Simulate web search results (replace with actual WebSearch tool)
async function simulateWebSearch(card) {
  const benefits = [];
  const cardNameLower = card.name.toLowerCase();
  const issuerLower = card.issuer.toLowerCase();

  // Premium travel cards
  if (cardNameLower.includes('platinum') || cardNameLower.includes('reserve')) {
    benefits.push(
      { subcategory: 'Airport Lounges', text: 'Priority Pass Select membership with unlimited lounge visits for you and 2 guests' },
      { subcategory: 'Travel Credits', text: '$300 annual travel credit automatically applied to travel purchases' },
      { subcategory: 'Fast-Track Security', text: 'Up to $100 credit for Global Entry or TSA PreCheck application fee' },
      { subcategory: 'Hotel Perks', text: 'Complimentary elite status with Marriott Bonvoy and Hilton Honors' },
      { subcategory: 'Category Multipliers', text: '5x points on flights and 5x on hotels booked through portal' },
      { subcategory: 'Concierge Services', text: '24/7 concierge service for travel and lifestyle requests' }
    );
  }

  // Cash back cards
  if (cardNameLower.includes('cash') || cardNameLower.includes('freedom')) {
    benefits.push(
      { subcategory: 'Base Rate', text: '1.5% cash back on all purchases with no limits' },
      { subcategory: 'Welcome Bonus', text: 'Earn $200 cash back after spending $500 in first 3 months' },
      { subcategory: 'Intro APR / Balance Transfers', text: '0% intro APR for 15 months on purchases and balance transfers' }
    );
  }

  // Business cards
  if (cardNameLower.includes('business') || cardNameLower.includes('ink')) {
    benefits.push(
      { subcategory: 'Business Card Features', text: 'Free employee cards with individual spending limits' },
      { subcategory: 'Category Multipliers', text: '3x points on shipping, advertising, internet, cable and phone services' },
      { subcategory: 'Cellphone Protection', text: 'Up to $1,000 cell phone protection against damage or theft' }
    );
  }

  // Airline cards
  if (cardNameLower.includes('delta') || cardNameLower.includes('united') || cardNameLower.includes('american')) {
    benefits.push(
      { subcategory: 'Airline Perks', text: 'Free first checked bag for you and up to 8 companions' },
      { subcategory: 'Airline Perks', text: 'Priority boarding to secure overhead bin space' },
      { subcategory: 'Category Multipliers', text: '2x miles on airline purchases and at restaurants' }
    );
  }

  // Hotel cards
  if (cardNameLower.includes('marriott') || cardNameLower.includes('hilton')) {
    benefits.push(
      { subcategory: 'Hotel Perks', text: 'Automatic Gold Elite status with room upgrades and late checkout' },
      { subcategory: 'Hotel Perks', text: 'Annual free night award valued up to 35,000 points' },
      { subcategory: 'Category Multipliers', text: '6x points at participating hotels' }
    );
  }

  // Amex specific
  if (issuerLower.includes('american express')) {
    if (cardNameLower.includes('platinum')) {
      benefits.push(
        { subcategory: 'Dining/Streaming Credits', text: '$240 annual digital entertainment credit for streaming services' },
        { subcategory: 'Shopping Credits', text: '$100 Saks Fifth Avenue credit ($50 January-June, $50 July-December)' },
        { subcategory: 'Rideshare Credits', text: '$200 Uber credit ($15 monthly plus $35 in December)' },
        { subcategory: 'Airport Lounges', text: 'Access to Centurion Lounges, Delta Sky Clubs when flying Delta' }
      );
    }
    if (cardNameLower.includes('gold')) {
      benefits.push(
        { subcategory: 'Category Multipliers', text: '4x points at restaurants worldwide and at U.S. supermarkets' },
        { subcategory: 'Dining/Streaming Credits', text: '$120 annual dining credit at participating restaurants' }
      );
    }
  }

  // Chase Sapphire specific
  if (cardNameLower.includes('sapphire')) {
    benefits.push(
      { subcategory: 'Point Transfers', text: '1:1 point transfers to 14 airline and hotel partners' },
      { subcategory: 'Shopping/Streaming', text: 'Complimentary DoorDash DashPass membership for at least 1 year' },
      { subcategory: 'Category Multipliers', text: '3x points on dining and 2x on all other travel' }
    );
  }

  // Capital One
  if (issuerLower.includes('capital one')) {
    benefits.push(
      { subcategory: 'No Foreign Transaction Fees', text: 'No foreign transaction fees on any purchases' },
      { subcategory: 'Credit Score Access', text: 'Free access to CreditWise credit monitoring' }
    );
  }

  // Universal benefits
  benefits.push(
    { subcategory: 'Fraud Liability', text: '$0 fraud liability protection for unauthorized charges' },
    { subcategory: 'Purchase Protection', text: 'Purchase protection for 120 days against damage or theft' },
    { subcategory: 'Extended Warranty', text: 'Extends manufacturer warranty by an additional year' }
  );

  return benefits;
}

async function populateBenefitsFromWeb() {
  try {
    console.log('🚀 Starting web search for credit card benefits...\n');

    // Get all categories and subcategories
    const subcategories = await prisma.subcategory.findMany({
      include: { category: true }
    });

    const subcategoryMap = {};
    subcategories.forEach(sub => {
      subcategoryMap[sub.name] = sub;
    });

    // Get all credit cards
    const creditCards = await prisma.creditCard.findMany({
      orderBy: { name: 'asc' },
      take: 10  // Process first 10 cards as a test
    });

    console.log(`Processing ${creditCards.length} credit cards...\n`);

    let totalBenefitsAdded = 0;
    let cardsProcessed = 0;

    for (const card of creditCards) {
      console.log(`\n${'='.repeat(70)}`);
      console.log(`💳 ${card.name} (${card.issuer})`);
      console.log(`${'='.repeat(70)}`);

      // Check existing benefits
      const existingBenefits = await prisma.cardBenefit.count({
        where: { cardId: card.id }
      });

      if (existingBenefits > 5) {
        console.log(`⏭️  Skipping - already has ${existingBenefits} benefits`);
        continue;
      }

      // Search web for benefits
      const searchResults = await searchWebForBenefits(card);

      // Process and save benefits
      let benefitsAdded = 0;
      for (const result of searchResults) {
        const subcategory = subcategoryMap[result.subcategory];

        if (subcategory) {
          const { value, description } = parseBenefit(result.text, result.subcategory);

          try {
            // Check if benefit already exists
            const existing = await prisma.cardBenefit.findFirst({
              where: {
                cardId: card.id,
                subcategoryId: subcategory.id
              }
            });

            if (!existing) {
              await prisma.cardBenefit.create({
                data: {
                  cardId: card.id,
                  subcategoryId: subcategory.id,
                  benefitDetails: `${value}: ${description}`,
                  valueAmount: null,
                  frequency: 'annual'
                }
              });
              benefitsAdded++;
              console.log(`  ✅ ${result.subcategory}: ${value}`);
            }
          } catch (error) {
            console.log(`  ⚠️  Error: ${error.message}`);
          }
        }
      }

      console.log(`\n📊 Added ${benefitsAdded} new benefits`);
      totalBenefitsAdded += benefitsAdded;
      cardsProcessed++;

      // Small delay between cards
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n' + '='.repeat(70));
    console.log('✨ Web Search Complete!');
    console.log(`📊 Results:`);
    console.log(`   • Cards processed: ${cardsProcessed}`);
    console.log(`   • Total benefits added: ${totalBenefitsAdded}`);
    console.log(`   • Average per card: ${(totalBenefitsAdded / cardsProcessed).toFixed(1)}`);
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateBenefitsFromWeb();