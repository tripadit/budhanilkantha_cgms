import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ComplaintService } from './complaint.service';
import {
  CreateComplaintDto,
  UpdateComplaintStatusDto,
} from './dto/complaint.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';

@ApiTags('Complaints')
@ApiBearerAuth()
@Controller('complaints')
export class ComplaintController {
  constructor(private readonly complaintService: ComplaintService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Submit a new complaint' })
  @UseInterceptors(
    FilesInterceptor('attachments', 10, {
      storage: diskStorage({
        destination: (req: any, file: any, cb: any) => {
          const uploadPath = './uploads';
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath);
          }
          cb(null, uploadPath);
        },
        filename: (req: any, file: any, cb: any) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`,
          );
        },
      }),
    }),
  )
  async create(
    @Request() req: any,
    @Body() body: any,
    @UploadedFiles() files: any[],
  ) {
    const citizenId = req.user.id;

    console.log('--- NEW COMPLAINT REQUEST ---');
    console.log('Body:', body);
    console.log('Files:', files?.length || 0);

    const data = body || {};

    if (!data.title || !data.description || !data.category) {
      throw new BadRequestException(
        'Required fields missing: title, description, and category are mandatory.',
      );
    }

    const createDto: CreateComplaintDto = {
      title: data.title,
      description: data.description,
      category: data.category,
      location: data.location,
      wardNumber: data.wardNumber ? Number(data.wardNumber) : undefined,
      latitude: data.latitude ? Number(data.latitude) : undefined,
      longitude: data.longitude ? Number(data.longitude) : undefined,
      priority: data.priority,
    };

    return this.complaintService.create(citizenId, createDto, files);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({ summary: 'Get all complaints (with filters)' })
  async findAll(@Query() query: any) {
    return this.complaintService.findAll(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  @ApiOperation({ summary: 'Get complaints submitted by the current citizen' })
  async getMyComplaints(@Request() req: any) {
    const citizenId = req.user.id;
    return this.complaintService.getCitizenComplaints(citizenId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('map')
  @ApiOperation({ summary: 'Get geocoded complaints for mapping' })
  async getMapData(@Query() query: any) {
    return this.complaintService.getMapData(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get('stats')
  @ApiOperation({ summary: 'Get complaint statistics' })
  async getStats() {
    return this.complaintService.getStats();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Get complaint details by ID' })
  async findOne(@Param('id') id: string) {
    return this.complaintService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update complaint status (Admin/Officer only)' })
  async updateStatus(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateComplaintStatusDto,
  ) {
    const actorId = req.user.id;
    const actorRole = req.user.role;
    return this.complaintService.updateStatus(
      id,
      actorId,
      actorRole,
      updateStatusDto,
    );
  }
}
