const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateAmexImage() {
  try {
    // Update Amex Business Platinum card image
    const updated = await prisma.creditCard.updateMany({
      where: {
        name: 'Amex Business Platinum'
      },
      data: {
        cardImageUrl: 'https://u.cubeupload.com/ccbackground/amexbizplat.png'
      }
    });

    console.log(`Updated ${updated.count} card(s) with new image URL`);
  } catch (error) {
    console.error('Error updating card image:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAmexImage();