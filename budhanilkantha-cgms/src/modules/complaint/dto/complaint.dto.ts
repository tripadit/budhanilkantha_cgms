import { IsString, IsOptional, IsNumber, IsNotEmpty, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Priority } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateComplaintDto {
  @ApiProperty({ example: 'Pothole on Main Road' })
  @IsString()
  @IsOptional()
  title: string;

  @ApiProperty({ example: 'There is a large pothole near the ward office.' })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({ example: 'Road' })
  @IsString()
  @IsOptional()
  category: string;

  @ApiProperty({ example: 4 })
  @IsOptional()
  wardNumber?: any;

  @ApiProperty({ example: 'Near Ward 4 Office' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ example: 27.7695, required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  latitude?: number;

  @ApiProperty({ example: 85.3582, required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  longitude?: number;

  @ApiProperty({ enum: Priority, example: Priority.MEDIUM })
  @IsOptional()
  priority?: Priority;
}

export class UpdateComplaintStatusDto {
  @ApiProperty({ example: 'ASSIGNED' })
  @IsString()
  @IsOptional()
  status: string;

  @ApiProperty({ example: 'Assigned to Public Works department for repair.' })
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiProperty({ example: 'uuid-of-officer' })
  @IsOptional()
  officerId?: string;

  @ApiProperty({ example: 'uuid-of-department' })
  @IsOptional()
  departmentId?: string;
}

export class AddEvidenceDto {
  @ApiProperty({ example: 'Repair completed. New asphalt laid.' })
  @IsString()
  @IsNotEmpty()
  caption: string;
}

export class VerifyResolutionDto {
  @ApiProperty({ example: 'ACCEPTED', enum: ['ACCEPTED', 'REJECTED'] })
  @IsEnum(['ACCEPTED', 'REJECTED'])
  status: 'ACCEPTED' | 'REJECTED';

  @ApiProperty({ example: 'Looks good, thank you.' })
  @IsString()
  @IsOptional()
  comment?: string;
}

export class SubmitFeedbackDto {
  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @Type(() => Number)
  rating: number;

  @ApiProperty({ example: 'Great service.' })
  @IsString()
  @IsOptional()
  comment?: string;
}
