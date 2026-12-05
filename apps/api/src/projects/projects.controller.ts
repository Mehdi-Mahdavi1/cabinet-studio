import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { StorageService } from '../storage/storage.service.js';
import { ProjectsService } from './projects.service.js';

class CreateProjectDto {
  @IsString() @MinLength(3) @MaxLength(120) title: string;
  @IsString() @MinLength(10) @MaxLength(2000) description: string;
  @IsOptional() @IsString() @MaxLength(60) city?: string;
  @IsOptional() @IsString() @MaxLength(60) layout?: string;
  @IsOptional() @IsString() @MaxLength(80) material?: string;
}

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projects: ProjectsService,
    private readonly storage: StorageService,
  ) {}

  @Get()
  list() {
    return this.projects.list();
  }

  @Get(':slug')
  one(@Param('slug') slug: string) {
    return this.projects.bySlug(decodeURIComponent(slug));
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 10 * 1024 * 1024 } }))
  async create(@Body() dto: CreateProjectDto, @UploadedFile() file?: Express.Multer.File) {
    const image = await this.storage.saveImage(file, 'projects');
    return this.projects.create(dto, image);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.remove(id);
  }
}
