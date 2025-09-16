const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addTestUserAndCards() {
  try {
    console.log('🔄 Adding test user and sample cards to their wallet...');

    // Check if demo user already exists
    let user = await prisma.user.findUnique({
      where: { email: 'demo@creditcardchecklist.com' }
    });

    if (!user) {
      // Create demo user
      user = await prisma.user.create({
        data: {
          email: 'demo@creditcardchecklist.com',
          name: 'Demo User',
          password: null // No password for demo
        }
      });
      console.log(`✅ Created demo user: ${user.name} (ID: ${user.id})`);
    } else {
      console.log(`✅ Demo user already exists: ${user.name} (ID: ${user.id})`);
    }

    // Get some popular cards to add to the user's wallet
    const popularCards = [
      // Chase Sapphire Reserve
      await prisma.creditCard.findFirst({ where: { issuer: 'Chase', name: { contains: 'Sapphire Reserve' } } }),
      // Amex Platinum (personal)
      await prisma.creditCard.findFirst({ where: { issuer: 'American Express', name: { contains: 'Platinum' } } }),
      // Capital One Venture X
      await prisma.creditCard.findFirst({ where: { issuer: 'Capital One', name: { contains: 'Venture X' } } }),
    ].filter(Boolean);

    console.log(`\n📱 Found ${popularCards.length} popular cards to add...`);

    for (const card of popularCards) {
      // Check if user already has this card
      const existingUserCard = await prisma.userCard.findUnique({
        where: {
          userId_cardId: {
            userId: user.id,
            cardId: card.id
          }
        }
      });

      if (!existingUserCard) {
        // Add card to user's wallet
        const userCard = await prisma.userCard.create({
          data: {
            userId: user.id,
            cardId: card.id,
            cardOpenDate: new Date(),
            annualFeeDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
            signupBonusDeadline: card.bonusTimeframe ?
              new Date(Date.now() + card.bonusTimeframe * 24 * 60 * 60 * 1000) : null,
            notes: `Demo card added on ${new Date().toLocaleDateString()}`
          }
        });

        console.log(`  ✅ Added ${card.name} to user's wallet (UserCard ID: ${userCard.id})`);
      } else {
        console.log(`  ⚠️  User already has ${card.name}`);
      }
    }

    // Display user's wallet summary
    const userCards = await prisma.userCard.findMany({
      where: { userId: user.id },
      include: {
        card: {
          include: {
            cardBenefits: true
          }
        }
      }
    });

    console.log(`\n📊 User wallet summary:`);
    console.log(`  • User: ${user.name} (${user.email})`);
    console.log(`  • Total Cards: ${userCards.length}`);

    const totalAnnualFees = userCards.reduce((sum, uc) => sum + (uc.card.annualFee || 0), 0);
    const totalBenefits = userCards.reduce((sum, uc) => sum + (uc.card.cardBenefits?.length || 0), 0);

    console.log(`  • Total Annual Fees: $${totalAnnualFees}`);
    console.log(`  • Total Benefits: ${totalBenefits}`);

    console.log(`\n💡 Use this user ID for testing: ${user.id}`);
    console.log(`📧 Email: ${user.email}`);

  } catch (error) {
    console.error('❌ Error adding test user and cards:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup
addTestUserAndCards();
