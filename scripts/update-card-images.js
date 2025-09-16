const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const BASE_IMAGE_URL = 'https://raw.githubusercontent.com/andenacitelli/credit-card-bonuses-api/main/exports';

async function updateCardImages() {
  try {
    console.log('Fetching credit card data from API...');
    const response = await fetch('https://raw.githubusercontent.com/andenacitelli/credit-card-bonuses-api/main/exports/data.json');
    const apiCards = await response.json();

    console.log(`Found ${apiCards.length} cards in API`);

    // Get all our existing cards
    const existingCards = await prisma.creditCard.findMany();
    console.log(`Found ${existingCards.length} cards in database`);

    let updatedCount = 0;

    for (const existingCard of existingCards) {
      // Try to find a matching card in the API data
      const apiCard = apiCards.find(ac => {
        const apiName = ac.name.toLowerCase();
        const dbName = existingCard.name.toLowerCase();

        // Check for exact match or close match
        return apiName === dbName ||
               apiName.includes(dbName.split(' ').slice(0, 3).join(' ')) ||
               dbName.includes(apiName.split(' ').slice(0, 3).join(' '));
      });

      if (apiCard && apiCard.imageUrl) {
        // Construct full image URL
        const fullImageUrl = apiCard.imageUrl.startsWith('http')
          ? apiCard.imageUrl
          : `${BASE_IMAGE_URL}${apiCard.imageUrl}`;

        console.log(`Updating ${existingCard.name} with image: ${fullImageUrl}`);

        await prisma.creditCard.update({
          where: { id: existingCard.id },
          data: { cardImageUrl: fullImageUrl }
        });

        updatedCount++;
      }
    }

    // Also add some popular cards from the API if they don't exist
    const popularCards = [
      'Chase Sapphire Preferred',
      'Chase Sapphire Reserve',
      'American Express Platinum',
      'American Express Gold',
      'Capital One Venture X',
      'Capital One Venture',
      'Citi Premier',
      'Chase Freedom Unlimited',
      'Chase Freedom Flex',
      'Discover it Cash Back'
    ];

    for (const cardName of popularCards) {
      const apiCard = apiCards.find(ac =>
        ac.name.toLowerCase().includes(cardName.toLowerCase()) ||
        cardName.toLowerCase().includes(ac.name.toLowerCase())
      );

      if (apiCard) {
        const existingCard = await prisma.creditCard.findFirst({
          where: {
            name: {
              contains: cardName.split(' ')[0]
            }
          }
        });

        if (!existingCard) {
          const fullImageUrl = apiCard.imageUrl.startsWith('http')
            ? apiCard.imageUrl
            : `${BASE_IMAGE_URL}${apiCard.imageUrl}`;

          // Parse annual fee
          let annualFee = 0;
          if (typeof apiCard.annualFee === 'string') {
            annualFee = parseInt(apiCard.annualFee.replace(/[^0-9]/g, '')) || 0;
          } else if (typeof apiCard.annualFee === 'number') {
            annualFee = apiCard.annualFee;
          }

          console.log(`Adding new card: ${apiCard.name}`);

          await prisma.creditCard.create({
            data: {
              name: apiCard.name,
              issuer: apiCard.issuer.replace(/_/g, ' ').toLowerCase()
                .replace(/\b\w/g, l => l.toUpperCase()),
              annualFee: annualFee,
              cardImageUrl: fullImageUrl,
              isActive: true
            }
          });
        }
      }
    }

    console.log(`✅ Updated ${updatedCount} card images`);

  } catch (error) {
    console.error('Error updating card images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateCardImages();