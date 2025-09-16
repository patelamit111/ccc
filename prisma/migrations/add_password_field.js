const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addPasswordField() {
  try {
    console.log('Adding password field to existing users...');

    // This migration should be run after updating the schema
    // The password field has already been added to schema.prisma

    // You can update existing users to have a default password if needed
    // For demo purposes, you might want to do this:
    /*
    const users = await prisma.user.findMany({
      where: { password: null }
    });

    for (const user of users) {
      await prisma.user.update({
        where: { id: user.id },
        data: { password: await bcrypt.hash('demo123', 12) }
      });
    }
    */

    console.log('Password field migration completed');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addPasswordField();