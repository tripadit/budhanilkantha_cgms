"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Atomic-Migrating Department structure...');
    const existingDepts = await prisma.department.findMany();
    const nameToId = new Map(existingDepts.map(d => [d.name.toLowerCase(), d.id]));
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
    for (const dept of newDepartments) {
        const existingId = nameToId.get(dept.name.toLowerCase());
        if (existingId) {
            const existingRecord = existingDepts.find(d => d.id === existingId);
            if (existingRecord && existingRecord.code !== dept.code) {
                console.log(`Temporary rename of collision: ${existingRecord.name}`);
                await prisma.department.update({
                    where: { id: existingId },
                    data: { name: `LEGACY_${existingRecord.name}` }
                });
            }
        }
    }
    const createdDepartments = {};
    for (const dept of newDepartments) {
        const d = await prisma.department.upsert({
            where: { code: dept.code },
            update: { name: dept.name, description: dept.description },
            create: dept,
        });
        createdDepartments[dept.code] = d.id;
    }
    const MAPPING = {
        'PUBLIC_WORKS': 'UDI',
        'HEALTH_SANITATION': 'HEALTH',
        'ENVIRONMENT': 'ENV',
        'WATER_SUPPLY': 'UDI',
        'ADMINISTRATION': 'ADMIN',
    };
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
                }
                catch (e) {
                    console.warn(`SLA merge conflict for ${newCode} at priority ${sla.priority}. Skipping.`);
                }
            }
            await prisma.complaintRouting.updateMany({ where: { targetDepartmentId: oldDept.id }, data: { targetDepartmentId: newId } });
            await prisma.complaintRouting.updateMany({ where: { aiDepartmentId: oldDept.id }, data: { aiDepartmentId: newId } });
            await prisma.department.delete({ where: { id: oldDept.id } });
        }
    }
    const users = [
        { phoneNumber: '9800000001', fullName: 'Super Admin', role: client_1.Role.SUPER_ADMIN },
        { phoneNumber: '9800000002', fullName: 'Ward 4 Admin', role: client_1.Role.ADMIN, wardNumber: 4 },
        { phoneNumber: '9800000003', fullName: 'Health Officer', role: client_1.Role.OFFICER, departmentId: createdDepartments['HEALTH'] },
        { phoneNumber: '9800000004', fullName: 'Infrastructure Lead', role: client_1.Role.OFFICER, departmentId: createdDepartments['UDI'] },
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
//# sourceMappingURL=seed.js.map