"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() { const users = await prisma.user.findMany({ select: { phoneNumber: true, role: true, fullName: true } }); console.log(users); }
main().finally(() => prisma.$disconnect());
//# sourceMappingURL=list_tmp.js.map