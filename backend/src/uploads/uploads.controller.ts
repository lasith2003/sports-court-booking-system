import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile as NestUploadedFile,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { Request } from 'express';
import { UploadsService, UploadedFile } from './uploads.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.VENUE_OWNER, Role.ADMIN)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({
    summary: '[VENUE_OWNER / ADMIN] Upload an image for a venue or court',
    description:
      'Uploads an image (JPEG, PNG, WEBP, max 5MB) and returns a public URL.',
  })
  @ApiResponse({ status: 201, description: 'Image uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file or file too large' })
  async uploadFile(
    @NestUploadedFile() file: UploadedFile,
    @Req() req: Request,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Please attach an image file using the "file" field',
      );
    }
    const hostUrl = `${req.protocol}://${req.get('host')}`;
    return this.uploadsService.saveFile(file, hostUrl);
  }
}
