import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    // Check if ExecutiveAlert exists and can be queried
    const alerts = await prisma.executiveAlert.findMany({ take: 1 });
    console.log("Query ExecutiveAlert success:", Array.isArray(alerts));
    
    // Check table and indexes using raw SQL
    const indexQuery = await prisma.$queryRawUnsafe(`
      SELECT indexname, indexdef 
      FROM pg_indexes 
      WHERE tablename = 'ExecutiveAlert';
    `);
    console.log("Indexes on ExecutiveAlert:", JSON.stringify(indexQuery, null, 2));

    // Check enum using raw SQL
    const enumQuery = await prisma.$queryRawUnsafe(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = '"AlertSeverity"'::regtype;
    `);
    console.log("AlertSeverity enum values:", JSON.stringify(enumQuery, null, 2));

  } catch (e) {
    console.error("Database Verification Error:", e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
