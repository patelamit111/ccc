const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedDemo() {
  console.log('🌱 Creating demo data...');

  try {
    const demoEmail = 'demo@example.com';
    const demoPassword = process.env.DEMO_USER_PASSWORD || 'demo1234';
    const hashedPassword = await bcrypt.hash(demoPassword, 12);

    // Create or update the demo user so they always have a login password
    const user = await prisma.user.upsert({
      where: { email: demoEmail },
      update: {
        name: 'Demo User',
        password: hashedPassword,
      },
      create: {
        email: demoEmail,
        name: 'Demo User',
        password: hashedPassword,
      },
    });
    console.log('✅ Demo user ready:', user.email);
    console.log('   ↳ Password:', demoPassword);

    // Reset existing wallet data for a clean slate
    await prisma.userBenefit.deleteMany({
      where: {
        userCard: {
          userId: user.id,
        },
      },
    });
    await prisma.userCard.deleteMany({ where: { userId: user.id } });

    // Get some cards to add to user's wallet
    const cards = await prisma.creditCard.findMany({
      take: 3
    });

    if (cards.length === 0) {
      console.log('❌ No credit cards found. Please run the main seed script first.');
      return;
    }

    // Add cards to user's wallet with realistic dates
    const now = new Date();

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];

      // Calculate dates based on when card was "opened"
      const monthsAgo = 6 + i * 4; // Cards opened 6, 10, 14 months ago
      const cardOpenDate = new Date(now);
      cardOpenDate.setMonth(cardOpenDate.getMonth() - monthsAgo);

      const annualFeeDate = new Date(cardOpenDate);
      annualFeeDate.setFullYear(annualFeeDate.getFullYear() + 1);

      const signupBonusDeadline = new Date(cardOpenDate);
      signupBonusDeadline.setMonth(signupBonusDeadline.getMonth() + 3);

      const userCard = await prisma.userCard.create({
        data: {
          userId: user.id,
          cardId: card.id,
          cardOpenDate,
          annualFeeDate,
          signupBonusDeadline,
          signupBonusCompleted: i > 0, // First card bonus not completed
          notes: i === 0 ? 'Working on signup bonus' : null
        },
        include: {
          card: true
        }
      });

      console.log(`💳 Added ${card.name} to wallet`);

      // Add some benefit tracking for each card
      const subcategories = await prisma.subcategory.findMany({
        take: 3,
        skip: i * 3 // Different benefits for each card
      });

      for (const subcategory of subcategories) {
        const expirationDate = new Date(now);
        expirationDate.setMonth(expirationDate.getMonth() + Math.floor(Math.random() * 12));

        await prisma.userBenefit.create({
          data: {
            userCardId: userCard.id,
            subcategoryId: subcategory.id,
            isActivated: true,
            usageCount: Math.floor(Math.random() * 5),
            valueUsed: subcategory.typicalValue ? Math.random() * subcategory.typicalValue : null,
            expirationDate: Math.random() > 0.5 ? expirationDate : null,
            maxUsage: Math.random() > 0.5 ? 10 : null
          }
        });
      }

      console.log(`   ✅ Added benefit tracking for ${card.name}`);
    }

    console.log('✨ Demo data created successfully!');
    console.log('📱 You can now login as demo@example.com');

  } catch (error) {
    console.error('❌ Error creating demo data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedDemo();
