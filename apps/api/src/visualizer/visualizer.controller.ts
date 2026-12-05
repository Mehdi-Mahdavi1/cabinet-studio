import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { JwtService } from '@nestjs/jwt';
import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { StorageService } from '../storage/storage.service.js';
import { VisualizerService } from './visualizer.service.js';
import { finishKeys, handleKeys, styleKeys } from './options.js';
import type { FinishKey, HandleKey, StyleKey } from './options.js';

class CreateVisualizationDto {
  @IsIn(styleKeys) style: StyleKey;
  @IsIn(finishKeys) finish: FinishKey;
  @IsIn(handleKeys) handle: HandleKey;
  @IsOptional() @IsString() @MaxLength(400) notes?: string;
  @IsOptional() @IsString() @MaxLength(80) contactName?: string;
  @IsOptional()
  @Matches(/^(\+98|0)?9\d{9}$/, { message: 'شماره موبایل معتبر نیست.' })
  contactPhone?: string;
}

type Files = { kitchen?: Express.Multer.File[]; reference?: Express.Multer.File[] };

@Controller('visualizer')
export class VisualizerController {
  constructor(
    private readonly visualizer: VisualizerService,
    private readonly storage: StorageService,
    private readonly jwt: JwtService,
  ) {}

  /** Public. Heavy + costs money per call, so it is throttled hard: 6 per 10 minutes per IP. */
  @Throttle({ default: { limit: 6, ttl: 600_000 } })
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'kitchen', maxCount: 1 },
        { name: 'reference', maxCount: 1 },
      ],
      { limits: { fileSize: 10 * 1024 * 1024, files: 2 } },
    ),
  )
  async create(
    @Body() dto: CreateVisualizationDto,
    @UploadedFiles() files: Files,
    @Headers('authorization') auth?: string,
  ) {
    if (!files?.kitchen?.[0]) throw new BadRequestException('عکس آشپزخانه الزامی است.');

    // Admin requests carry a valid JWT; everyone else is a customer.
    let source: 'customer' | 'admin' = 'customer';
    const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;
    if (token) {
      try {
        const payload = await this.jwt.verifyAsync(token);
        if (payload.role === 'admin') source = 'admin';
      } catch {
        /* invalid token: treat as customer */
      }
    }

    const kitchen = await this.storage.saveImage(files.kitchen[0], 'kitchens');
    const reference = files.reference?.[0]
      ? await this.storage.saveImage(files.reference[0], 'references', 1024)
      : undefined;

    return this.visualizer.create({ ...dto, source, kitchen, reference });
  }

  // Admin routes come first so ":id" doesn't swallow them.
  @UseGuards(JwtAuthGuard)
  @Get('admin/list')
  adminList() {
    return this.visualizer.adminList();
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.visualizer.remove(id);
  }

  /** Polled by the browser while the image is being made. */
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Get(':id')
  one(@Param('id', ParseUUIDPipe) id: string, @Query('token') token: string) {
    return this.visualizer.getForOwner(id, token);
  }
}
