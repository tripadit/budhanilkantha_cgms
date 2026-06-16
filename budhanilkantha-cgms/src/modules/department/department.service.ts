import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { Role } from '@prisma/client';

@Injectable()
export class DepartmentService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDepartmentDto) {
    return this.prisma.department.create({ data: dto });
  }

  async findAll() {
    return this.prisma.department.findMany({
      include: {
        _count: { select: { users: true, complaints: true } },
        users: {
          where: { role: Role.DEPARTMENT_HEAD },
          select: { id: true, fullName: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id },
      include: {
        users: true,
        slas: true,
      },
    });
    if (!department) throw new NotFoundException('Department not found');
    return department;
  }

  async update(id: string, dto: UpdateDepartmentDto) {
    return this.prisma.$transaction(async (tx) => {
      const currentDept = await tx.department.findUnique({ where: { id } });
      if (!currentDept) throw new NotFoundException('Department not found');

      // If head is being changed
      if (dto.headId && dto.headId !== currentDept.headId) {
        // Remove old head role if they are no longer head of any department
        if (currentDept.headId) {
          const otherDeptsWithSameHead = await tx.department.count({
            where: { headId: currentDept.headId, id: { not: id } }
          });
          if (otherDeptsWithSameHead === 0) {
            await tx.user.update({
              where: { id: currentDept.headId },
              data: { role: Role.OFFICER }
            });
          }
        }

        // Set new head role
        await tx.user.update({
          where: { id: dto.headId },
          data: { role: Role.DEPARTMENT_HEAD, departmentId: id }
        });
      }

      return tx.department.update({ where: { id }, data: dto });
    });
  }

  async remove(id: string) {
    return this.prisma.department.delete({ where: { id } });
  }
}
