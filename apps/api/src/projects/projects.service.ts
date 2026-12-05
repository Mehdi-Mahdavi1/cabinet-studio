import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StorageService, StoredImage } from '../storage/storage.service.js';
import { Project } from './project.entity.js';

/** Persian-aware slug: keeps Persian letters, turns spaces into dashes. */
export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u200c\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly repo: Repository<Project>,
    private readonly storage: StorageService,
  ) {}

  private view(p: Project) {
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      city: p.city,
      layout: p.layout,
      material: p.material,
      image: {
        url: this.storage.urlFor(p.imageKey),
        width: p.imageWidth,
        height: p.imageHeight,
      },
      createdAt: p.createdAt,
    };
  }

  async list() {
    const rows = await this.repo.find({ order: { createdAt: 'DESC' } });
    return rows.map((p) => this.view(p));
  }

  async bySlug(slug: string) {
    const row = await this.repo.findOne({ where: { slug } });
    if (!row) throw new NotFoundException('پروژه پیدا نشد.');
    return this.view(row);
  }

  async create(
    data: Pick<Project, 'title' | 'description'> &
      Partial<Pick<Project, 'city' | 'layout' | 'material'>>,
    image: StoredImage,
  ) {
    const slug = slugify(data.title);
    if (!slug) throw new ConflictException('عنوان معتبر نیست.');
    if (await this.repo.exists({ where: { slug } }))
      throw new ConflictException('پروژه‌ای با این عنوان قبلاً ثبت شده است.');
    const saved = await this.repo.save(
      this.repo.create({
        ...data,
        city: data.city ?? null,
        layout: data.layout ?? null,
        material: data.material ?? null,
        slug,
        imageKey: image.key,
        imageWidth: image.width,
        imageHeight: image.height,
      }),
    );
    return this.view(saved);
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('پروژه پیدا نشد.');
    return { ok: true };
  }
}
