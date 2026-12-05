import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdir, writeFile } from 'fs/promises';
import { join, resolve } from 'path';
import { randomUUID } from 'crypto';
import sharp, { type OutputInfo } from 'sharp';

export type StoredImage = {
  /** Path relative to the upload dir, e.g. "kitchens/abc.webp" */
  key: string;
  /** Public URL served by the API */
  url: string;
  width: number;
  height: number;
  buffer: Buffer;
  mimeType: string;
};

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

@Injectable()
export class StorageService {
  private readonly root: string;
  private readonly publicBase: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.get('UPLOAD_DIR') ?? './uploads');
    this.publicBase = (
      config.get('PUBLIC_API_URL') ?? 'http://localhost:4000'
    ).replace(/\/$/, '');
  }

  /**
   * Validates, re-encodes (strips EXIF/GPS, fixes orientation, caps size)
   * and stores the image as WebP.
   */
  async saveImage(
    file: Express.Multer.File | undefined,
    folder: 'kitchens' | 'references' | 'projects',
    maxSide = 2048,
  ): Promise<StoredImage> {
    if (!file) throw new BadRequestException('فایل تصویر ارسال نشده است.');
    if (!ALLOWED.has(file.mimetype))
      throw new BadRequestException('فقط تصاویر JPG، PNG و WebP پذیرفته می‌شوند.');
    if (file.size > MAX_BYTES)
      throw new BadRequestException('حجم تصویر نباید بیشتر از ۱۰ مگابایت باشد.');

    let out: { data: Buffer; info: OutputInfo };
    try {
      out = await sharp(file.buffer)
        .rotate()
        .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new BadRequestException('تصویر معتبر نیست یا خراب شده است.');
    }
    return this.write(out.data, folder, out.info.width, out.info.height);
  }

  /** Stores raw bytes coming from the AI model. */
  async saveGenerated(data: Buffer): Promise<StoredImage> {
    const out = await sharp(data)
      .webp({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    return this.write(out.data, 'results', out.info.width, out.info.height);
  }

  private async write(
    buffer: Buffer,
    folder: string,
    width: number,
    height: number,
  ): Promise<StoredImage> {
    const dir = join(this.root, folder);
    await mkdir(dir, { recursive: true });
    const name = `${randomUUID()}.webp`;
    await writeFile(join(dir, name), buffer);
    const key = `${folder}/${name}`;
    return {
      key,
      url: `${this.publicBase}/files/${key}`,
      width,
      height,
      buffer,
      mimeType: 'image/webp',
    };
  }

  urlFor(key: string) {
    return `${this.publicBase}/files/${key}`;
  }
}
