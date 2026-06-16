import { IsInt, IsNotEmpty, IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateDepartmentSlaDto {
  @ApiProperty({ example: 72 })
  @IsInt()
  @IsNotEmpty()
  targetHours: number;

  @ApiProperty({ example: 48 })
  @IsInt()
  @IsNotEmpty()
  warningHours: number;

  @ApiProperty({ example: 96 })
  @IsInt()
  @IsNotEmpty()
  escalationHours: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class SlaConfigResponseDto {
  @ApiProperty()
  departmentId: string;

  @ApiProperty()
  departmentName: string;

  @ApiProperty()
  targetHours: number;

  @ApiProperty()
  warningHours: number;

  @ApiProperty()
  escalationHours: number;

  @ApiProperty()
  isActive: boolean;
}
