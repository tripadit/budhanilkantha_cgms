import { PrismaClient, Role, ComplaintStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Departments
  const departments = [
    { name: 'Public Works', code: 'PUBLIC_WORKS', description: 'Roads, bridges, and physical infrastructure' },
    { name: 'Health & Sanitation', code: 'HEALTH_SANITATION', description: 'Waste management and health services' },
    { name: 'Environment', code: 'ENVIRONMENT', description: 'Parks, greenery, and environmental protection' },
    { name: 'Water Supply', code: 'WATER_SUPPLY', description: 'Drinking water and drainage' },
    { name: 'Administration', code: 'ADMINISTRATION', description: 'General municipality administration' },
  ];

  const createdDepartments = [];
  for (const dept of departments) {
    const d = await prisma.department.upsert({
      where: { name: dept.name },
      update: {},
      create: dept,
    });
    createdDepartments.push(d);
  }

  // 2. Create Users
  const healthDeptId = createdDepartments.find(d => d.name === 'Health & Sanitation')!.id;
  const users = [
    {
      phoneNumber: '9800000001',
      fullName: 'Super Admin',
      role: Role.SUPER_ADMIN,
    },
    {
      phoneNumber: '9800000002',
      fullName: 'Ward 4 Admin',
      role: Role.ADMIN,
      wardNumber: 4,
    },
    {
      phoneNumber: '9800000003',
      fullName: 'Health Officer',
      role: Role.OFFICER,
      departmentId: healthDeptId,
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { phoneNumber: user.phoneNumber },
      update: {
        fullName: user.fullName,
        role: user.role,
        departmentId: user.departmentId || null,
      },
      create: user,
    });
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
