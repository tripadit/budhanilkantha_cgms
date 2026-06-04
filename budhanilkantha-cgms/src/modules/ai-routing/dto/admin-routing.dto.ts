import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RoutingStatus, UrgencyLevel, Priority } from '@prisma/client';

export class RoutingQueueQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsEnum(RoutingStatus)
  status?: RoutingStatus;

  @IsOptional()
  @IsEnum(UrgencyLevel)
  urgency?: UrgencyLevel;

  @IsOptional()
  @IsString()
  departmentId?: string;

  @IsOptional()
  @IsString()
  complaintId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  minConfidence?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  maxConfidence?: number;
}

export class ApproveRoutingDto {
  @IsOptional()
  @IsString()
  comment?: string;
}

export class ReassignRoutingDto {
  @IsString()
  targetDepartmentId: string;

  @IsString()
  reason: string;

  @IsOptional()
  @IsString()
  targetOfficerId?: string; // Optional: Allow manual override of officer too
}
