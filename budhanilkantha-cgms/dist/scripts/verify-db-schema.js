"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
async function main() {
    const prisma = new client_1.PrismaClient();
    try {
        const alerts = await prisma.executiveAlert.findMany({ take: 1 });
        console.log("Query ExecutiveAlert success:", Array.isArray(alerts));
        const indexQuery = await prisma.$queryRawUnsafe(`
      SELECT indexname, indexdef 
      FROM pg_indexes 
      WHERE tablename = 'ExecutiveAlert';
    `);
        console.log("Indexes on ExecutiveAlert:", JSON.stringify(indexQuery, null, 2));
        const enumQuery = await prisma.$queryRawUnsafe(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = '"AlertSeverity"'::regtype;
    `);
        console.log("AlertSeverity enum values:", JSON.stringify(enumQuery, null, 2));
    }
    catch (e) {
        console.error("Database Verification Error:", e);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
//# sourceMappingURL=verify-db-schema.js.map