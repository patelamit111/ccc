const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function addCardBenefits() {
  console.log('🌱 Adding card benefits...');

  try {
    // Get all categories and subcategories
    const categories = await prisma.category.findMany({
      include: { subcategories: true }
    });

    // Create a map for easy lookup
    const subcategoryMap = {};
    categories.forEach(cat => {
      cat.subcategories.forEach(sub => {
        subcategoryMap[`${cat.name}:${sub.name}`] = sub.id;
      });
    });

    // Define benefits for each card
    const cardBenefits = {
      'Chase Sapphire Reserve': [
        { sub: 'Travel Perks:Airport Lounges', details: 'Priority Pass Select membership with unlimited visits', value: 429 },
        { sub: 'Credits & Rebates:Travel Credits', details: '$300 annual travel credit', value: 300, frequency: 'annual' },
        { sub: 'Travel Perks:Fast-Track Security', details: 'TSA PreCheck/Global Entry credit up to $100', value: 100, frequency: 'per_5_years' },
        { sub: 'Credits & Rebates:Dining/Streaming Credits', details: 'DoorDash DashPass membership + $60 credit', value: 120, frequency: 'annual' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '3x points on travel and dining', frequency: 'per_purchase' },
        { sub: 'Protections & Insurance:Travel Insurance', details: 'Trip cancellation/interruption insurance up to $10,000', value: 10000 },
        { sub: 'Protections & Insurance:Auto Insurance', details: 'Primary rental car insurance', frequency: 'per_rental' },
        { sub: 'Lifestyle & Partner Perks:Rideshare', details: 'Lyft Pink membership', value: 199, frequency: 'annual' },
      ],
      'American Express Platinum': [
        { sub: 'Travel Perks:Airport Lounges', details: 'Centurion & Priority Pass lounges, Delta Sky Clubs', value: 600 },
        { sub: 'Credits & Rebates:Travel Credits', details: '$200 airline incidental credit', value: 200, frequency: 'annual' },
        { sub: 'Credits & Rebates:Shopping Credits', details: '$100 Saks credit ($50 x2)', value: 100, frequency: 'annual' },
        { sub: 'Credits & Rebates:Rideshare Credits', details: '$200 Uber credit ($15/mo + $20 Dec)', value: 200, frequency: 'annual' },
        { sub: 'Credits & Rebates:Dining/Streaming Credits', details: 'Disney+, ESPN+, Hulu bundle; $240 digital entertainment', value: 240, frequency: 'annual' },
        { sub: 'Travel Perks:Hotel Perks', details: 'Hilton Honors Gold, Marriott Bonvoy Gold status', frequency: 'ongoing' },
        { sub: 'Travel Perks:Fast-Track Security', details: 'Global Entry or TSA PreCheck credit', value: 100, frequency: 'per_4_years' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '5x on flights and hotels', frequency: 'per_purchase' },
        { sub: 'Access & Community:Concierge Services', details: '24/7 Platinum Concierge service', frequency: 'ongoing' },
      ],
      'Capital One Venture X': [
        { sub: 'Credits & Rebates:Travel Credits', details: '$300 annual travel credit via Capital One Travel', value: 300, frequency: 'annual' },
        { sub: 'Travel Perks:Airport Lounges', details: 'Priority Pass + Capital One Lounges', value: 429 },
        { sub: 'Travel Perks:Fast-Track Security', details: 'TSA PreCheck/Global Entry credit', value: 100, frequency: 'per_4_years' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '10x miles on hotels/cars via Capital One Travel, 5x on flights', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Base Rate', details: '2x miles on all purchases', frequency: 'per_purchase' },
        { sub: 'Travel Perks:Hotel Perks', details: '10,000 bonus miles anniversary bonus', value: 100, frequency: 'annual' },
        { sub: 'Protections & Insurance:Travel Insurance', details: 'Trip cancellation and interruption insurance', value: 5000 },
        { sub: 'Protections & Insurance:Auto Insurance', details: 'Primary rental car coverage', frequency: 'per_rental' },
      ],
      'Citi Double Cash': [
        { sub: 'Rewards & Earnings:Base Rate', details: '2% cash back on all purchases (1% when you buy, 1% when you pay)', frequency: 'per_purchase' },
        { sub: 'Account Features:Intro APR / Balance Transfers', details: '0% APR on balance transfers for 18 months', frequency: 'one_time' },
        { sub: 'Protections & Insurance:Purchase Protection', details: 'Purchase protection for 120 days', value: 1000 },
        { sub: 'Protections & Insurance:Extended Warranty', details: 'Extends warranty by 2 years', frequency: 'per_item' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
      ],
      'Chase Sapphire Preferred': [
        { sub: 'Credits & Rebates:Travel Credits', details: '$50 annual hotel credit', value: 50, frequency: 'annual' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '3x on dining, 2x on travel', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Point Transfers', details: '1:1 point transfers to airlines and hotels', frequency: 'ongoing' },
        { sub: 'Protections & Insurance:Travel Insurance', details: 'Trip cancellation/interruption insurance', value: 5000 },
        { sub: 'Protections & Insurance:Auto Insurance', details: 'Primary rental car insurance', frequency: 'per_rental' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
      ],
      'American Express Gold': [
        { sub: 'Credits & Rebates:Dining/Streaming Credits', details: '$120 dining credit ($10/month)', value: 120, frequency: 'annual' },
        { sub: 'Credits & Rebates:Rideshare Credits', details: '$120 Uber credit ($10/month)', value: 120, frequency: 'annual' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '4x at restaurants, 4x at US supermarkets', frequency: 'per_purchase' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
        { sub: 'Protections & Insurance:Purchase Protection', details: 'Purchase protection up to $10,000', value: 10000 },
      ],
      'Capital One SavorOne': [
        { sub: 'Rewards & Earnings:Base Rate', details: '3% cash back on dining and entertainment, 3% at grocery stores', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '5% cash back on hotels and rental cars booked through Capital One Travel', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Welcome Bonus', details: '$200 cash back after $500 spend in 3 months', value: 200, frequency: 'one_time' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
        { sub: 'Protections & Insurance:Extended Warranty', details: 'Extended warranty protection', frequency: 'per_item' },
        { sub: 'Account Features:Intro APR / Balance Transfers', details: '0% intro APR for 15 months on purchases and balance transfers', frequency: 'one_time' },
      ],
      'Discover it Cash Back': [
        { sub: 'Rewards & Earnings:Rotating Categories', details: '5% cash back on rotating categories (up to $1,500 per quarter)', frequency: 'quarterly' },
        { sub: 'Rewards & Earnings:Base Rate', details: '1% cash back on all other purchases', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Welcome Bonus', details: 'Cashback Match - double all cash back earned in first year', frequency: 'one_time' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
        { sub: 'Account Features:Intro APR / Balance Transfers', details: '0% intro APR for 15 months on purchases and balance transfers', frequency: 'one_time' },
        { sub: 'Protections & Insurance:Fraud Liability', details: '$0 fraud liability guarantee', frequency: 'ongoing' },
        { sub: 'Account Features:Credit Score Access', details: 'Free FICO Credit Score on statements', frequency: 'monthly' },
      ],
      'Wells Fargo Active Cash': [
        { sub: 'Rewards & Earnings:Base Rate', details: '2% cash rewards on all purchases', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Welcome Bonus', details: '$200 cash rewards bonus after $500 spend in 3 months', value: 200, frequency: 'one_time' },
        { sub: 'Account Features:Intro APR / Balance Transfers', details: '0% intro APR for 15 months on purchases and qualifying balance transfers', frequency: 'one_time' },
        { sub: 'Lifestyle & Partner Perks:Cellphone Protection', details: 'Cell phone protection up to $600', value: 600, frequency: 'per_claim' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
        { sub: 'Protections & Insurance:Fraud Liability', details: 'Zero liability protection', frequency: 'ongoing' },
      ],
      'Bank of America Premium Rewards': [
        { sub: 'Rewards & Earnings:Category Multipliers', details: '2x points on travel and dining', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Base Rate', details: '1.5x points on all other purchases', frequency: 'per_purchase' },
        { sub: 'Credits & Rebates:Travel Credits', details: '$100 annual airline incidental credit', value: 100, frequency: 'annual' },
        { sub: 'Travel Perks:Fast-Track Security', details: 'TSA PreCheck or Global Entry credit up to $100', value: 100, frequency: 'per_4_years' },
        { sub: 'Rewards & Earnings:Welcome Bonus', details: '60,000 points after $4,000 spend in 90 days', value: 500, frequency: 'one_time' },
        { sub: 'Banking / Financial Perks:Relationship Bonuses', details: 'Up to 75% rewards bonus with Preferred Rewards', frequency: 'ongoing' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
      ],
      'Marriott Bonvoy Boundless': [
        { sub: 'Travel Perks:Hotel Perks', details: 'Free night award (up to 35,000 points) every year', value: 150, frequency: 'annual' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '6x points at Marriott Bonvoy hotels', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Base Rate', details: '2x points on all other purchases', frequency: 'per_purchase' },
        { sub: 'Travel Perks:Hotel Perks', details: 'Automatic Silver Elite status', frequency: 'ongoing' },
        { sub: 'Rewards & Earnings:Welcome Bonus', details: '3 Free Night Awards after $3,000 spend in 3 months', value: 450, frequency: 'one_time' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
        { sub: 'Travel Perks:Hotel Perks', details: '15 Elite Night Credits each year', frequency: 'annual' },
      ],
      'United Explorer Card': [
        { sub: 'Travel Perks:Airline Perks', details: 'Free first checked bag for you and companion', value: 70, frequency: 'per_trip' },
        { sub: 'Travel Perks:Airline Perks', details: 'Priority boarding on United flights', frequency: 'per_flight' },
        { sub: 'Rewards & Earnings:Category Multipliers', details: '2x miles on United purchases, dining, and hotel stays', frequency: 'per_purchase' },
        { sub: 'Rewards & Earnings:Welcome Bonus', details: '60,000 miles after $3,000 spend in 3 months', value: 700, frequency: 'one_time' },
        { sub: 'Travel Perks:Airline Perks', details: '2 United Club passes per year', value: 118, frequency: 'annual' },
        { sub: 'Travel Perks:Fast-Track Security', details: 'TSA PreCheck or Global Entry credit up to $100', value: 100, frequency: 'per_4_years' },
        { sub: 'Travel Perks:No Foreign Transaction Fees', details: 'No foreign transaction fees', frequency: 'ongoing' },
        { sub: 'Protections & Insurance:Travel Insurance', details: 'Trip cancellation/interruption insurance', value: 1500, frequency: 'per_trip' },
      ],
    };

    // Add benefits to cards
    for (const [cardName, benefits] of Object.entries(cardBenefits)) {
      const card = await prisma.creditCard.findFirst({
        where: { name: cardName }
      });

      if (!card) {
        console.log(`⏭️  Skipping ${cardName} (not found)`);
        continue;
      }

      console.log(`💳 Adding benefits for ${cardName}...`);

      for (const benefit of benefits) {
        const subcategoryId = subcategoryMap[benefit.sub];
        if (!subcategoryId) {
          console.log(`   ❌ Subcategory not found: ${benefit.sub}`);
          continue;
        }

        try {
          await prisma.cardBenefit.create({
            data: {
              cardId: card.id,
              subcategoryId: subcategoryId,
              benefitDetails: benefit.details,
              valueAmount: benefit.value || null,
              frequency: benefit.frequency || null
            }
          });
          console.log(`   ✅ Added: ${benefit.details.substring(0, 50)}...`);
        } catch (error) {
          if (error.code === 'P2002') {
            console.log(`   ⏭️  Already exists: ${benefit.details.substring(0, 50)}...`);
          } else {
            throw error;
          }
        }
      }
    }

    console.log('✨ Card benefits added successfully!');
  } catch (error) {
    console.error('❌ Error adding benefits:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addCardBenefits();