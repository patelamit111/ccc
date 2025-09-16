const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function addSpecificCards() {
  try {
    // Get the demo user
    const user = await prisma.user.findUnique({
      where: { email: 'demo@example.com' }
    });

    if (!user) {
      console.log('Demo user not found. Please run seed script first.');
      return;
    }

    // Define the cards to add
    const cardsToAdd = [
      {
        name: 'Amex Platinum',
        issuer: 'American Express',
        annualFee: 695,
        cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/platinum-card.png'
      },
      {
        name: 'Amex Business Platinum',
        issuer: 'American Express',
        annualFee: 695,
        cardImageUrl: 'https://icm.aexp-static.com/Internet/Acquisition/US_en/AppContent/OneSite/category/cardarts/business-platinum.png'
      },
      {
        name: 'Chase Sapphire Reserve',
        issuer: 'Chase',
        annualFee: 550,
        cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/sapphire_reserve.png'
      },
      {
        name: 'Chase Ink Business Preferred',
        issuer: 'Chase',
        annualFee: 95,
        cardImageUrl: 'https://creditcards.chase.com/K-Marketplace/images/cardart/ink_business_preferred.png'
      },
      {
        name: 'Apple Card',
        issuer: 'Goldman Sachs',
        annualFee: 0,
        cardImageUrl: 'https://www.apple.com/v/apple-card/q/images/overview/apple_card__f75m3qsepmqa_large.jpg'
      },
      {
        name: 'Capital One Venture X',
        issuer: 'Capital One',
        annualFee: 395,
        cardImageUrl: 'https://ecm.capitalone.com/WCM/card/products/venture-x-card-art.png'
      }
    ];

    // Create credit cards and user cards
    for (const cardData of cardsToAdd) {
      // Check if card already exists
      let creditCard = await prisma.creditCard.findFirst({
        where: {
          name: cardData.name,
          issuer: cardData.issuer
        }
      });

      if (!creditCard) {
        creditCard = await prisma.creditCard.create({
          data: cardData
        });
        console.log(`Created card: ${cardData.name}`);
      } else {
        console.log(`Card already exists: ${cardData.name}`);
      }

      // Check if user already has this card
      const existingUserCard = await prisma.userCard.findFirst({
        where: {
          userId: user.id,
          cardId: creditCard.id
        }
      });

      if (!existingUserCard) {
        await prisma.userCard.create({
          data: {
            userId: user.id,
            cardId: creditCard.id
          }
        });
        console.log(`Added ${cardData.name} to user's wallet`);
      } else {
        console.log(`User already has ${cardData.name}`);
      }
    }

    console.log('\n✅ All cards have been added successfully!');
  } catch (error) {
    console.error('Error adding cards:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addSpecificCards();