const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function importCardsFromAPI() {
  try {
    console.log('Fetching credit card data from API...');

    // Fetch the data
    const response = await fetch('https://raw.githubusercontent.com/andenacitelli/credit-card-bonuses-api/main/exports/data.json');
    const data = await response.json();

    console.log(`Found ${data.length} cards in API`);

    // Optional: demo user is not required for import anymore

    let imported = 0;
    let updated = 0;
    let skipped = 0;

    // Process each card
    for (const apiCard of data) {
      try {
        // Extract issuer from the card name or use bank field
        // Prefer issuer enum over bank label
        const issuerEnum = (apiCard.issuer || '').toString();
        const issuerMap = {
          'AMERICAN_EXPRESS': 'American Express',
          'CHASE': 'Chase',
          'CAPITAL_ONE': 'Capital One',
          'CITI': 'Citi',
          'DISCOVER': 'Discover',
          'WELLS_FARGO': 'Wells Fargo',
          'BANK_OF_AMERICA': 'Bank of America',
          'US_BANK': 'US Bank',
          'BARCLAYS': 'Barclays',
          'SYNCHRONY': 'Synchrony',
          'COMENITY': 'Comenity',
        };
        let issuer = issuerMap[issuerEnum] || apiCard.bank || 'Unknown';
        let cardName = apiCard.name;

        // Clean up issuer names
        if (issuer === 'Bank of America') issuer = 'Bank of America';
        else if (issuer === 'Capital One') issuer = 'Capital One';
        else if (issuer === 'Chase') issuer = 'Chase';
        else if (issuer === 'Citi') issuer = 'Citi';
        else if (issuer === 'American Express' || issuer === 'Amex') issuer = 'American Express';
        else if (issuer === 'Wells Fargo') issuer = 'Wells Fargo';
        else if (issuer === 'Barclays') issuer = 'Barclays';
        else if (issuer === 'US Bank') issuer = 'US Bank';

        // Parse annual fee (number in dataset)
        let annualFee = typeof apiCard.annualFee === 'number' ? apiCard.annualFee : 0;

        // Normalize image URL
        const BASE = 'https://raw.githubusercontent.com/andenacitelli/credit-card-bonuses-api/main/exports';
        const imageUrl = apiCard.imageUrl ? (apiCard.imageUrl.startsWith('http') ? apiCard.imageUrl : `${BASE}${apiCard.imageUrl}`) : null;

        // Check if card already exists
        let creditCard = await prisma.creditCard.findFirst({
          where: { name: cardName }
        });

        const cardData = {
          name: cardName,
          issuer: issuer,
          annualFee: annualFee,
          cardImageUrl: imageUrl,
          cardNetwork: apiCard.network || null,
          signupBonus: Array.isArray(apiCard.offers) && apiCard.offers.length ? `${apiCard.offers[0].amount?.[0]?.amount || ''} after ${apiCard.offers[0].spend || ''} spend` : null,
          bonusMinSpend: apiCard.minimumSpend ?
            parseInt(apiCard.minimumSpend.replace(/[^0-9]/g, '')) || null : null,
          bonusTimeframe: apiCard.timeFrame ?
            parseInt(apiCard.timeFrame.replace(/[^0-9]/g, '')) || null : null,
          applicationUrl: apiCard.url || null,
        };

        if (!creditCard) {
          // Create new card
          creditCard = await prisma.creditCard.create({
            data: cardData
          });
          console.log(`✅ Imported: ${cardName}`);
          imported++;
        } else {
          // Update existing card with new data
          creditCard = await prisma.creditCard.update({
            where: { id: creditCard.id },
            data: {
              issuer: issuer,
              annualFee: cardData.annualFee,
              cardImageUrl: cardData.cardImageUrl || creditCard.cardImageUrl,
              cardNetwork: cardData.cardNetwork || creditCard.cardNetwork,
              signupBonus: cardData.signupBonus || creditCard.signupBonus,
              bonusMinSpend: cardData.bonusMinSpend || creditCard.bonusMinSpend,
              bonusTimeframe: cardData.bonusTimeframe || creditCard.bonusTimeframe,
              applicationUrl: cardData.applicationUrl || creditCard.applicationUrl,
            }
          });
          console.log(`📝 Updated: ${cardName}`);
          updated++;
        }

      } catch (error) {
        console.log(`⚠️ Skipped ${apiCard.name}: ${error.message}`);
        skipped++;
      }
    }

    console.log('\n📊 Import Summary:');
    console.log(`✅ Imported: ${imported} new cards`);
    console.log(`📝 Updated: ${updated} existing cards`);
    console.log(`⚠️ Skipped: ${skipped} cards`);
    console.log('\n✨ Import complete!');

  } catch (error) {
    console.error('Error importing cards:', error);
  } finally {
    await prisma.$disconnect();
  }
}

importCardsFromAPI();
