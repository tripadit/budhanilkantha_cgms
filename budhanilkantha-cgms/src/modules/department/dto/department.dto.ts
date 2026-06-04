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
}
