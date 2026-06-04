"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    await prisma.user.upsert({ where: { phoneNumber: '9800000001' }, update: { role: client_1.Role.SUPER_ADMIN, fullName: 'Super Admin' }, create: { phoneNumber: '9800000001', role: client_1.Role.SUPER_ADMIN, fullName: 'Super Admin' } });
    await prisma.user.upsert({ where: { phoneNumber: '9800000002' }, update: { role: client_1.Role.ADMIN, fullName: 'Ward Admin' }, create: { phoneNumber: '9800000002', role: client_1.Role.ADMIN, fullName: 'Ward Admin' } });
    await prisma.user.upsert({ where: { phoneNumber: '9800000003' }, update: { role: client_1.Role.OFFICER, fullName: 'Health Officer' }, create: { phoneNumber: '9800000003', role: client_1.Role.OFFICER, fullName: 'Health Officer' } });
    console.log('Credentials Reset to Simple Format');
}
main().finally(() => prisma.$disconnect());
//# sourceMappingURL=reset_creds.js.map