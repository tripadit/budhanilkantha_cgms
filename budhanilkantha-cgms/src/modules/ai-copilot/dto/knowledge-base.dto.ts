import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { KnowledgeType } from '@prisma/client';

export class CreateKnowledgeBaseDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: KnowledgeType })
  @IsEnum(KnowledgeType)
  type: KnowledgeType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  departmentId?: string;

  @ApiProperty({ required: false, default: [] })
  @IsArray()
  @IsOptional()
  tags?: any;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  sourceDocument?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  sourceUrl?: string;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isGlobal?: boolean;
}

export class UpdateKnowledgeBaseDto extends CreateKnowledgeBaseDto {
  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  isArchived?: boolean;
}
