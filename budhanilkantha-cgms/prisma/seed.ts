import { PrismaClient, Role, ComplaintStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Atomic-Migrating Department structure...');

  // 1. Fetch existing departments to check for name collisions
  const existingDepts = await prisma.department.findMany();
  const nameToId = new Map(existingDepts.map(d => [d.name.toLowerCase(), d.id]));

  // 2. Define the 13 Budhanilkantha Municipal Branches
  const newDepartments = [
    { name: 'Administration', code: 'ADMIN', description: 'General governance and ward operations' },
    { name: 'Education, Youth & Sports', code: 'EDU_YOUTH', description: 'Schools, scholarships, and sports development' },
    { name: 'Economic Development', code: 'ECON_DEV', description: 'Cooperatives, markets, and small business' },
    { name: 'Urban Development & Infrastructure', code: 'UDI', description: 'Roads, bridges, streetlights, and water network' },
    { name: 'Environment', code: 'ENV', description: 'Waste management, parks, and pollution control' },
    { name: 'Disaster Management', code: 'DISASTER', description: 'Emergency response, flood, and fire safety' },
    { name: 'Municipal Police', code: 'POLICE', description: 'Local enforcement and public order' },
    { name: 'Revenue Management', code: 'REVENUE', description: 'Property and business taxation' },
    { name: 'Public Land Protection', code: 'LAND_PROT', description: 'Safeguarding public assets and riverbanks' },
    { name: 'Judicial Committee', code: 'JUDICIAL', description: 'Legal mediation and neighbor disputes' },
    { name: 'Livestock Development', code: 'LIVESTOCK', description: 'Stray animals and meat shop hygiene' },
    { name: 'Public Health', code: 'HEALTH', description: 'Municipal clinics and epidemic control' },
    { name: 'IT Section', code: 'IT', description: 'Digital services and municipal portal' },
  ];

  // STEP A: To avoid UNIQUE constraint conflict on NAME, we first RENAME legacy records that collide
  for (const dept of newDepartments) {
    const existingId = nameToId.get(dept.name.toLowerCase());
    if (existingId) {
      const existingRecord = existingDepts.find(d => d.id === existingId);
      // If the existing record is a legacy one (different code), rename it temporarily
      if (existingRecord && existingRecord.code !== dept.code) {
        console.log(`Temporary rename of collision: ${existingRecord.name}`);
        await prisma.department.update({
          where: { id: existingId },
          data: { name: `LEGACY_${existingRecord.name}` }
        });
      }
    }
  }

  // STEP B: Ensure new departments exist using UPSERT on CODE
  const createdDepartments: Record<string, string> = {};
  for (const dept of newDepartments) {
    const d = await prisma.department.upsert({
      where: { code: dept.code },
      update: { name: dept.name, description: dept.description },
      create: dept,
    });
    createdDepartments[dept.code] = d.id;
  }

  // 2. Data Migration Mapping (Legacy Code -> New Code)
  const MAPPING: Record<string, string> = {
    'PUBLIC_WORKS': 'UDI',
    'HEALTH_SANITATION': 'HEALTH',
    'ENVIRONMENT': 'ENV',
    'WATER_SUPPLY': 'UDI',
    'ADMINISTRATION': 'ADMIN',
  };

  // STEP C: Reassign relationships from legacy departments to new ones
  for (const [oldCode, newCode] of Object.entries(MAPPING)) {
    const oldDept = await prisma.department.findUnique({ where: { code: oldCode } });
    const newId = createdDepartments[newCode];

    if (oldDept && newId) {
      console.log(`Migrating data from ${oldCode} to ${newCode}...`);

      await prisma.user.updateMany({ where: { departmentId: oldDept.id }, data: { departmentId: newId } });
      await prisma.complaint.updateMany({ where: { departmentId: oldDept.id }, data: { departmentId: newId } });
      
      const oldSlas = await prisma.sLA.findMany({ where: { departmentId: oldDept.id } });
      for (const sla of oldSlas) {
        try {
          await prisma.sLA.update({ where: { id: sla.id }, data: { departmentId: newId } });
        } catch (e) {
          console.warn(`SLA merge conflict for ${newCode} at priority ${sla.priority}. Skipping.`);
        }
      }

      // Reassign legacy ComplaintRouting records
      await prisma.complaintRouting.updateMany({ where: { targetDepartmentId: oldDept.id }, data: { targetDepartmentId: newId } });
      await prisma.complaintRouting.updateMany({ where: { aiDepartmentId: oldDept.id }, data: { aiDepartmentId: newId } });

      // Final Cleanup: Remove the legacy department
      await prisma.department.delete({ where: { id: oldDept.id } });
    }
  }

  // 3. Ensure core users exist and are assigned to new departments
  const users = [
    { phoneNumber: '9800000001', fullName: 'Super Admin', role: Role.SUPER_ADMIN },
    { phoneNumber: '9800000002', fullName: 'Ward 4 Admin', role: Role.ADMIN, wardNumber: 4 },
    { phoneNumber: '9800000003', fullName: 'Health Officer', role: Role.OFFICER, departmentId: createdDepartments['HEALTH'] },
    { phoneNumber: '9800000004', fullName: 'Infrastructure Lead', role: Role.OFFICER, departmentId: createdDepartments['UDI'] },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { phoneNumber: user.phoneNumber },
      update: { fullName: user.fullName, role: user.role, departmentId: user.departmentId || null },
      create: user,
    });
  }

  console.log('Seeding and Migration completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
