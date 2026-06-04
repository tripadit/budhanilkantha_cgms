import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsEnum,
  IsInt,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ example: '9841234567' })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiProperty({ example: 'citizen@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'Ram Bahadur' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ enum: Role, default: Role.CITIZEN })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiProperty({ example: 4 })
  @IsInt()
  @IsOptional()
  wardNumber?: number;

  @ApiProperty({ example: 'uuid-of-department' })
  @IsString()
  @IsOptional()
  departmentId?: string;
}

export class UpdateUserDto extends CreateUserDto {}
