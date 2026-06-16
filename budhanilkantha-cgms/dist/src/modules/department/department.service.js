"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepartmentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
let DepartmentService = class DepartmentService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        return this.prisma.department.create({ data: dto });
    }
    async findAll() {
        return this.prisma.department.findMany({
            include: {
                _count: { select: { users: true, complaints: true } },
                users: {
                    where: { role: client_1.Role.DEPARTMENT_HEAD },
                    select: { id: true, fullName: true },
                },
            },
        });
    }
    async findOne(id) {
        const department = await this.prisma.department.findUnique({
            where: { id },
            include: {
                users: true,
                slas: true,
            },
        });
        if (!department)
            throw new common_1.NotFoundException('Department not found');
        return department;
    }
    async update(id, dto) {
        return this.prisma.$transaction(async (tx) => {
            const currentDept = await tx.department.findUnique({ where: { id } });
            if (!currentDept)
                throw new common_1.NotFoundException('Department not found');
            if (dto.headId && dto.headId !== currentDept.headId) {
                if (currentDept.headId) {
                    const otherDeptsWithSameHead = await tx.department.count({
                        where: { headId: currentDept.headId, id: { not: id } }
                    });
                    if (otherDeptsWithSameHead === 0) {
                        await tx.user.update({
                            where: { id: currentDept.headId },
                            data: { role: client_1.Role.OFFICER }
                        });
                    }
                }
                await tx.user.update({
                    where: { id: dto.headId },
                    data: { role: client_1.Role.DEPARTMENT_HEAD, departmentId: id }
                });
            }
            return tx.department.update({ where: { id }, data: dto });
        });
    }
    async remove(id) {
        return this.prisma.department.delete({ where: { id } });
    }
};
exports.DepartmentService = DepartmentService;
exports.DepartmentService = DepartmentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DepartmentService);
//# sourceMappingURL=department.service.js.map