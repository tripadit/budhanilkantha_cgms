"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const CONFIG = {
    CITIZEN: {
        phoneNumber: '977986701401',
        fullName: 'Adit Citizen',
    },
    OFFICER: {
        phoneNumber: '9779865543557',
        fullName: 'Department Officer',
    },
    ADMIN: {
        phoneNumber: '9779844653192',
        fullName: 'Ward Admin',
    }
};
async function main() {
    console.log('🚀 Starting User Phone Number Update...');
    try {
        const citizen = await prisma.user.upsert({
            where: { phoneNumber: CONFIG.CITIZEN.phoneNumber },
            update: {
                fullName: CONFIG.CITIZEN.fullName,
                role: client_1.Role.CITIZEN
            },
            create: {
                phoneNumber: CONFIG.CITIZEN.phoneNumber,
                fullName: CONFIG.CITIZEN.fullName,
                role: client_1.Role.CITIZEN
            },
        });
        console.log(`✅ Citizen Updated: ${citizen.fullName} (${citizen.phoneNumber})`);
        const officer = await prisma.user.findFirst({
            where: { role: client_1.Role.OFFICER }
        });
        if (officer) {
            const updatedOfficer = await prisma.user.update({
                where: { id: officer.id },
                data: {
                    phoneNumber: CONFIG.OFFICER.phoneNumber,
                    fullName: CONFIG.OFFICER.fullName
                }
            });
            console.log(`✅ Officer Updated: ${updatedOfficer.fullName} (${updatedOfficer.phoneNumber})`);
        }
        else {
            console.warn('⚠️ No user with role OFFICER found to update.');
        }
        const admin = await prisma.user.findFirst({
            where: { role: client_1.Role.ADMIN }
        });
        if (admin) {
            const updatedAdmin = await prisma.user.update({
                where: { id: admin.id },
                data: {
                    phoneNumber: CONFIG.ADMIN.phoneNumber,
                    fullName: CONFIG.ADMIN.fullName
                }
            });
            console.log(`✅ Admin Updated: ${updatedAdmin.fullName} (${updatedAdmin.phoneNumber})`);
        }
        console.log('\n✨ All numbers updated successfully.');
        console.log('You can now test the WhatsApp flow with these numbers.');
    }
    catch (error) {
        console.error('❌ Error updating users:', error);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
//# sourceMappingURL=update-users.js.map