import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Priority } from '@prisma/client';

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
