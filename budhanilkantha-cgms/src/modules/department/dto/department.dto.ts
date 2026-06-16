import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty({ example: 'Public Works' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'PW' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Handles roads, bridges, and infrastructure.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'uuid-of-head' })
  @IsString()
  @IsOptional()
  headId?: string;

  @ApiProperty({ example: '01-4370000' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'info@dept.gov.np' })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '10:00 AM - 5:00 PM' })
  @IsString()
  @IsOptional()
  officeHours?: string;

  @ApiProperty({ example: '9851000000' })
  @IsString()
  @IsOptional()
  emergencyContact?: string;
}

export class UpdateDepartmentDto {
  @ApiProperty({ example: 'Public Works', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'PW', required: false })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({
    example: 'Handles roads, bridges, and infrastructure.',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'uuid-of-head', required: false })
  @IsString()
  @IsOptional()
  headId?: string;

  @ApiProperty({ example: '01-4370000', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'info@dept.gov.np', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '10:00 AM - 5:00 PM', required: false })
  @IsString()
  @IsOptional()
  officeHours?: string;

  @ApiProperty({ example: '9851000000', required: false })
  @IsString()
  @IsOptional()
  emergencyContact?: string;
}
