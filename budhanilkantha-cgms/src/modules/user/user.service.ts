import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { phoneNumber: dto.phoneNumber },
          { email: dto.email || undefined },
        ],
      },
    });
    if (existing)
      throw new ConflictException('User with this phone/email already exists');

    // Default password for new officers/staff if not provided
    const password = dto.role !== 'CITIZEN' ? await bcrypt.hash('Default@123', 10) : null;

    return this.prisma.user.create({ 
      data: { 
        ...dto,
        password 
      } 
    });
  }

  async findAll(filters?: { role?: any, departmentId?: string, isActive?: boolean }) {
    return this.prisma.user.findMany({ 
      where: filters,
      include: { department: true } 
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { department: true, complaints: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByPhoneNumber(phoneNumber: string) {
    return this.prisma.user.findUnique({ where: { phoneNumber } });
  }

  async findOfficers() {
    return this.prisma.user.findMany({
      where: { 
        role: { in: ['OFFICER', 'DEPARTMENT_HEAD'] },
        isActive: true
      },
      select: {
        id: true,
        fullName: true,
        role: true,
        departmentId: true,
        department: { select: { name: true } },
      },
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    return this.prisma.user.update({ where: { id }, data: dto });
  }

  async toggleActivation(id: string) {
    const user = await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
    });
  }

  async resetPassword(id: string) {
    const hashedPassword = await bcrypt.hash('Reset@123', 10);
    return this.prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });
  }

  async remove(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}
