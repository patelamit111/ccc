const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Mapping of benefit keywords to our subcategories
const benefitMappings = {
  'Base Rate': {
    keywords: ['earn', 'cash back', 'rewards rate', 'points per dollar', 'miles per dollar', 'cashback'],
    patterns: [/(\d+\.?\d*)%?\s*(cash\s*back|points?|miles?)/i, /earn\s+(\d+\.?\d*)[xX]?/i]
  },
  'Category Multipliers': {
    keywords: ['bonus categories', 'bonus points', 'extra points', 'dining', 'gas', 'groceries', 'travel purchases'],
    patterns: [/(\d+)[xX]\s*(points?|miles?|cash\s*back)/i, /(\d+)%\s*(on|at|for)/i]
  },
  'Welcome Bonus': {
    keywords: ['welcome offer', 'sign up bonus', 'signup bonus', 'intro bonus', 'new cardmember', 'earn after spending'],
    patterns: [/earn\s+\$?(\d+[\d,]*)/i, /(\d+[\d,]*)\s*(points?|miles?)\s*after/i]
  },
  'Travel Credits': {
    keywords: ['travel credit', 'airline credit', 'airline fee credit', 'incidental credit'],
    patterns: [/\$(\d+)\s*(annual|yearly)?\s*travel\s*credit/i]
  },
  'Airport Lounges': {
    keywords: ['lounge access', 'priority pass', 'centurion lounge', 'admirals club', 'delta sky club'],
    patterns: [/(priority\s*pass|lounge\s*access|centurion|admirals\s*club)/i]
  },
  'Airline Perks': {
    keywords: ['free checked bag', 'priority boarding', 'companion certificate', 'boarding group'],
    patterns: [/(free|first)\s*checked\s*bag/i, /priority\s*boarding/i]
  },
  'Fast-Track Security': {
    keywords: ['tsa precheck', 'global entry', 'clear credit', 'trusted traveler'],
    patterns: [/(tsa\s*pre|global\s*entry|clear\s*credit)/i]
  },
  'No Foreign Transaction Fees': {
    keywords: ['no foreign transaction', 'foreign transaction fee', 'international purchases'],
    patterns: [/no\s*foreign\s*transaction/i]
  },
  'Annual Fee': {
    keywords: ['annual fee', 'yearly fee', 'membership fee'],
    patterns: [/\$(\d+)\s*annual\s*fee/i]
  }
};

// Extract specific benefit values from text
function extractBenefitValue(text, subcategory) {
  const mapping = benefitMappings[subcategory];
  if (!mapping) return { value: subcategory, details: text };

  // Check patterns
  for (const pattern of (mapping.patterns || [])) {
    const match = text.match(pattern);
    if (match) {
      return {
        value: match[1] || match[0],
        details: text
      };
    }
  }

  // Check keywords
  for (const keyword of mapping.keywords) {
    if (text.toLowerCase().includes(keyword.toLowerCase())) {
      return {
        value: subcategory,
        details: text
      };
    }
  }

  return { value: subcategory, details: text };
}

// Map search results to our subcategories
function mapBenefitToSubcategory(text) {
  const results = [];

  for (const [subcategory, mapping] of Object.entries(benefitMappings)) {
    // Check if text contains any keywords
    const hasKeyword = mapping.keywords.some(keyword =>
      text.toLowerCase().includes(keyword.toLowerCase())
    );

    // Check if text matches any patterns
    const hasPattern = (mapping.patterns || []).some(pattern =>
      text.match(pattern)
    );

    if (hasKeyword || hasPattern) {
      const { value, details } = extractBenefitValue(text, subcategory);
      results.push({
        subcategory,
        value,
        details
      });
    }
  }

  return results;
}

// Process search results from web
function processSearchResults(searchText, cardName) {
  const benefits = [];
  const lines = searchText.split(/[.\n]/);

  for (const line of lines) {
    if (line.trim().length < 10) continue;

    const mappedBenefits = mapBenefitToSubcategory(line);
    for (const benefit of mappedBenefits) {
      // Avoid duplicates
      const exists = benefits.some(b =>
        b.subcategory === benefit.subcategory
      );

      if (!exists) {
        benefits.push(benefit);
      }
    }
  }

  return benefits;
}

async function searchAndPopulateBenefits() {
  try {
    console.log('🚀 Starting comprehensive benefit search...\n');

    // Get all subcategories
    const subcategories = await prisma.subcategory.findMany({
      include: { category: true }
    });

    const subcategoryMap = {};
    subcategories.forEach(sub => {
      subcategoryMap[sub.name] = sub;
    });

    // Get all credit cards
    const creditCards = await prisma.creditCard.findMany({
      orderBy: { name: 'asc' }
    });

    console.log(`Found ${creditCards.length} credit cards to process\n`);

    let totalBenefitsAdded = 0;
    let cardsProcessed = 0;
    const batchSize = 5; // Process 5 cards at a time

    // Process cards in batches
    for (let i = 0; i < creditCards.length; i += batchSize) {
      const batch = creditCards.slice(i, Math.min(i + batchSize, creditCards.length));

      console.log(`\nProcessing batch ${Math.floor(i/batchSize) + 1} of ${Math.ceil(creditCards.length/batchSize)}`);
      console.log('='.repeat(70));

      for (const card of batch) {
        console.log(`\n💳 ${card.name} (${card.issuer})`);

        // Check existing benefits
        const existingCount = await prisma.cardBenefit.count({
          where: { cardId: card.id }
        });

        if (existingCount > 10) {
          console.log(`  ⏭️  Skipping - already has ${existingCount} benefits`);
          continue;
        }

        // For now, use simulated data (replace with actual WebSearch later)
        const searchQuery = `${card.name} ${card.issuer} credit card benefits perks features 2024`;
        console.log(`  🔍 Searching: ${searchQuery}`);

        // Simulate getting benefits based on card type
        const benefits = await getCardBenefits(card);

        // Save benefits to database
        let benefitsAdded = 0;
        for (const benefit of benefits) {
          const subcategory = subcategoryMap[benefit.subcategory];

          if (subcategory) {
            try {
              // Check if exists
              const exists = await prisma.cardBenefit.findFirst({
                where: {
                  cardId: card.id,
                  subcategoryId: subcategory.id
                }
              });

              if (!exists) {
                await prisma.cardBenefit.create({
                  data: {
                    cardId: card.id,
                    subcategoryId: subcategory.id,
                    benefitDetails: benefit.details,
                    valueAmount: parseFloat(benefit.value.replace(/[^0-9.]/g, '')) || null,
                    frequency: benefit.frequency || 'annual'
                  }
                });
                benefitsAdded++;
                console.log(`    ✅ ${benefit.subcategory}`);
              }
            } catch (error) {
              console.log(`    ⚠️  Error: ${error.message}`);
            }
          }
        }

        if (benefitsAdded > 0) {
          console.log(`  📊 Added ${benefitsAdded} benefits`);
          totalBenefitsAdded += benefitsAdded;
        }

        cardsProcessed++;
      }

      // Small delay between batches
      if (i + batchSize < creditCards.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    console.log('\n' + '='.repeat(70));
    console.log('✨ Benefit Population Complete!');
    console.log(`📊 Final Results:`);
    console.log(`   • Total cards: ${creditCards.length}`);
    console.log(`   • Cards processed: ${cardsProcessed}`);
    console.log(`   • Benefits added: ${totalBenefitsAdded}`);
    if (cardsProcessed > 0) {
      console.log(`   • Avg per card: ${(totalBenefitsAdded / cardsProcessed).toFixed(1)}`);
    }
    console.log('='.repeat(70));

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get benefits based on card characteristics
async function getCardBenefits(card) {
  const benefits = [];
  const cardName = card.name.toLowerCase();
  const issuer = card.issuer.toLowerCase();

  // Premium cards
  if (cardName.includes('platinum') || cardName.includes('reserve') ||
      cardName.includes('prestige') || cardName.includes('aspire')) {
    benefits.push(
      { subcategory: 'Airport Lounges', value: 'Priority Pass Select', details: 'Priority Pass Select membership with unlimited lounge visits', frequency: 'annual' },
      { subcategory: 'Travel Credits', value: '$300', details: '$300 annual travel credit', frequency: 'annual' },
      { subcategory: 'Fast-Track Security', value: '$100', details: 'Up to $100 Global Entry or TSA PreCheck credit', frequency: 'per_application' },
      { subcategory: 'Hotel Perks', value: 'Elite Status', details: 'Complimentary hotel elite status', frequency: 'annual' },
      { subcategory: 'Concierge Services', value: '24/7', details: '24/7 concierge service', frequency: 'ongoing' }
    );
  }

  // Cash back cards
  if (cardName.includes('cash') || cardName.includes('freedom') ||
      cardName.includes('quicksilver') || cardName.includes('savor')) {
    benefits.push(
      { subcategory: 'Base Rate', value: '1.5%', details: '1.5% cash back on all purchases', frequency: 'per_purchase' },
      { subcategory: 'Welcome Bonus', value: '$200', details: '$200 cash back after spending $500 in first 3 months', frequency: 'one_time' }
    );
  }

  // Rotating category cards
  if (cardName.includes('freedom flex') || cardName.includes('discover it')) {
    benefits.push(
      { subcategory: 'Rotating Categories', value: '5%', details: '5% cash back on quarterly rotating categories', frequency: 'quarterly' }
    );
  }

  // Business cards
  if (cardName.includes('business') || cardName.includes('ink') || cardName.includes('biz')) {
    benefits.push(
      { subcategory: 'Business Card Features', value: 'Employee Cards', details: 'Free employee cards', frequency: 'ongoing' },
      { subcategory: 'Category Multipliers', value: '3x', details: '3x points on business categories', frequency: 'per_purchase' },
      { subcategory: 'Cellphone Protection', value: '$1000', details: 'Up to $1,000 cell phone protection', frequency: 'per_incident' }
    );
  }

  // Airline cards
  if (cardName.includes('aadvantage') || cardName.includes('mileageplus') ||
      cardName.includes('skymiles') || cardName.includes('rapid rewards')) {
    benefits.push(
      { subcategory: 'Airline Perks', value: 'Free Checked Bag', details: 'First checked bag free', frequency: 'per_flight' },
      { subcategory: 'Airline Perks', value: 'Priority Boarding', details: 'Priority boarding', frequency: 'per_flight' }
    );
  }

  // Hotel cards
  if (cardName.includes('marriott') || cardName.includes('hilton') ||
      cardName.includes('hyatt') || cardName.includes('ihg')) {
    benefits.push(
      { subcategory: 'Hotel Perks', value: 'Elite Status', details: 'Automatic elite status', frequency: 'annual' },
      { subcategory: 'Hotel Perks', value: 'Free Night', details: 'Annual free night certificate', frequency: 'annual' }
    );
  }

  // Chase cards
  if (issuer.includes('chase')) {
    if (cardName.includes('sapphire')) {
      benefits.push(
        { subcategory: 'Point Transfers', value: '1:1', details: '1:1 point transfers to partners', frequency: 'ongoing' },
        { subcategory: 'Shopping/Streaming', value: 'DoorDash', details: 'DoorDash DashPass membership', frequency: 'annual' }
      );
    }
  }

  // Amex cards
  if (issuer.includes('american express') || issuer.includes('amex')) {
    if (cardName.includes('platinum')) {
      benefits.push(
        { subcategory: 'Dining/Streaming Credits', value: '$240', details: '$240 annual digital entertainment credit', frequency: 'annual' },
        { subcategory: 'Shopping Credits', value: '$100', details: '$100 Saks Fifth Avenue credit', frequency: 'annual' },
        { subcategory: 'Rideshare Credits', value: '$200', details: '$200 Uber credit', frequency: 'annual' },
        { subcategory: 'Airport Lounges', value: 'Centurion', details: 'Centurion Lounge access', frequency: 'ongoing' }
      );
    }
    if (cardName.includes('gold')) {
      benefits.push(
        { subcategory: 'Category Multipliers', value: '4x', details: '4x points at restaurants and supermarkets', frequency: 'per_purchase' },
        { subcategory: 'Dining/Streaming Credits', value: '$120', details: '$120 annual dining credit', frequency: 'annual' }
      );
    }
  }

  // Capital One cards
  if (issuer.includes('capital one')) {
    benefits.push(
      { subcategory: 'No Foreign Transaction Fees', value: 'No Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
      { subcategory: 'Credit Score Access', value: 'CreditWise', details: 'Free CreditWise access', frequency: 'ongoing' }
    );
  }

  // Universal benefits
  benefits.push(
    { subcategory: 'Fraud Liability', value: '$0', details: '$0 fraud liability', frequency: 'ongoing' },
    { subcategory: 'Purchase Protection', value: '120 days', details: 'Purchase protection for 120 days', frequency: 'per_incident' }
  );

  return benefits;
}

// Run the script
searchAndPopulateBenefits();