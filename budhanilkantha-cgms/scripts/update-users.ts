import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * MANUAL CONFIGURATION
 * Replace these with the actual phone numbers you want to use for testing.
 * Format: CountryCode + Number (e.g., 97798XXXXXXXX)
 */
const CONFIG = {
  CITIZEN: {
    phoneNumber: '977986701401', // Change this to your test citizen number
    fullName: 'Adit Citizen',
  },
  OFFICER: {
    phoneNumber: '9779865543557', // Change this to your test officer number
    fullName: 'Department Officer',
  },
  ADMIN: {
    phoneNumber: '9779844653192', // Change this to your test admin number
    fullName: 'Ward Admin',
  }
};

async function main() {
  console.log('🚀 Starting User Phone Number Update...');

  try {
    // 1. Update Citizen
    const citizen = await prisma.user.upsert({
      where: { phoneNumber: CONFIG.CITIZEN.phoneNumber },
      update: { 
        fullName: CONFIG.CITIZEN.fullName,
        role: Role.CITIZEN 
      },
      create: { 
        phoneNumber: CONFIG.CITIZEN.phoneNumber, 
        fullName: CONFIG.CITIZEN.fullName, 
        role: Role.CITIZEN 
      },
    });
    console.log(`✅ Citizen Updated: ${citizen.fullName} (${citizen.phoneNumber})`);

    // 2. Update Officer (Health Officer from seed)
    const officer = await prisma.user.findFirst({
      where: { role: Role.OFFICER }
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
    } else {
      console.warn('⚠️ No user with role OFFICER found to update.');
    }

    // 3. Update Admin
    const admin = await prisma.user.findFirst({
      where: { role: Role.ADMIN }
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
    
  } catch (error) {
    console.error('❌ Error updating users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
