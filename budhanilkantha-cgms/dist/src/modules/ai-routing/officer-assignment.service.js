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
exports.OfficerAssignmentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
let OfficerAssignmentService = class OfficerAssignmentService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findLeastWorkloadOfficer(departmentId) {
        const officers = await this.prisma.user.findMany({
            where: {
                departmentId,
                role: 'OFFICER',
            },
            select: {
                id: true,
                lastAssignedAt: true,
                _count: {
                    select: {
                        handledComplaints: {
                            where: {
                                status: { in: ['ASSIGNED', 'IN_PROGRESS'] },
                            },
                        },
                    },
                },
            },
        });
        if (officers.length === 0)
            return null;
        const sortedOfficers = officers.sort((a, b) => {
            if (a._count.handledComplaints !== b._count.handledComplaints) {
                return a._count.handledComplaints - b._count.handledComplaints;
            }
            const timeA = a.lastAssignedAt?.getTime() || 0;
            const timeB = b.lastAssignedAt?.getTime() || 0;
            return timeA - timeB;
        });
        return sortedOfficers[0].id;
    }
};
exports.OfficerAssignmentService = OfficerAssignmentService;
exports.OfficerAssignmentService = OfficerAssignmentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OfficerAssignmentService);
//# sourceMappingURL=officer-assignment.service.js.map