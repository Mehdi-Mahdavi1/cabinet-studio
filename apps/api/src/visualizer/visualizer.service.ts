import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { randomBytes, timingSafeEqual } from 'crypto';
import { readFile } from 'fs/promises';
import { join, resolve } from 'path';
import { ConfigService } from '@nestjs/config';
import { GeminiService } from '../gemini/gemini.service.js';
import { StorageService, StoredImage } from '../storage/storage.service.js';
import { Visualization } from './visualization.entity.js';
import { buildPrompt } from './prompt.js';
import { FinishKey, HandleKey, StyleKey } from './options.js';

type CreateInput = {
  style: StyleKey;
  finish: FinishKey;
  handle: HandleKey;
  notes?: string;
  contactName?: string;
  contactPhone?: string;
  source: 'customer' | 'admin';
  kitchen: StoredImage;
  reference?: StoredImage;
};

const MAX_PARALLEL = 3;
const MODEL_TIMEOUT_MS = 120_000;

@Injectable()
export class VisualizerService implements OnModuleInit {
  private readonly log = new Logger(VisualizerService.name);
  private running = 0;
  private readonly waiting: Array<() => void> = [];
  private readonly root: string;

  constructor(
    @InjectRepository(Visualization) private readonly repo: Repository<Visualization>,
    private readonly gemini: GeminiService,
    private readonly storage: StorageService,
    config: ConfigService,
  ) {
    this.root = resolve(config.get('UPLOAD_DIR') ?? './uploads');
  }

  /** A restart kills in-flight jobs; don't leave them spinning forever. */
  async onModuleInit() {
    await this.repo.update(
      { status: In(['queued', 'processing']) },
      { status: 'failed', error: 'پردازش به‌دلیل راه‌اندازی مجدد سرور متوقف شد. دوباره امتحان کنید.' },
    );
  }

  async create(input: CreateInput) {
    const token = randomBytes(24).toString('hex');
    const row = await this.repo.save(
      this.repo.create({
        accessToken: token,
        status: 'queued',
        kitchenKey: input.kitchen.key,
        referenceKey: input.reference?.key ?? null,
        style: input.style,
        finish: input.finish,
        handle: input.handle,
        notes: input.notes?.trim() || null,
        contactName: input.contactName?.trim() || null,
        contactPhone: input.contactPhone?.trim() || null,
        source: input.source,
      }),
    );
    // Fire and forget. The client polls GET /visualizer/:id.
    void this.enqueue(row.id);
    return { id: row.id, token };
  }

  private async enqueue(id: string) {
    if (this.running >= MAX_PARALLEL) {
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    }
    this.running++;
    try {
      await this.process(id);
    } finally {
      this.running--;
      this.waiting.shift()?.();
    }
  }

  private async process(id: string) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) return;
    await this.repo.update(id, { status: 'processing' });
    try {
      const kitchen = await readFile(join(this.root, row.kitchenKey));
      const images = [{ data: kitchen, mimeType: 'image/webp' }];
      if (row.referenceKey) {
        images.push({
          data: await readFile(join(this.root, row.referenceKey)),
          mimeType: 'image/webp',
        });
      }
      const prompt = buildPrompt({
        style: row.style as StyleKey,
        finish: row.finish as FinishKey,
        handle: row.handle as HandleKey,
        notes: row.notes,
        hasReference: Boolean(row.referenceKey),
      });

      const bytes = await Promise.race([
        this.gemini.editImage(prompt, images),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT')), MODEL_TIMEOUT_MS),
        ),
      ]);
      const saved = await this.storage.saveGenerated(bytes);
      await this.repo.update(id, { status: 'done', resultKey: saved.key, error: null });
    } catch (err) {
      this.log.error(`Visualization ${id} failed: ${(err as Error).message}`);
      const message =
        (err as Error).message === 'NO_IMAGE_RETURNED'
          ? 'هوش مصنوعی تصویری برنگرداند. با یک عکس واضح‌تر از آشپزخانه دوباره امتحان کنید.'
          : (err as Error).message === 'TIMEOUT'
            ? 'پردازش بیش از حد طول کشید. دوباره امتحان کنید.'
            : 'ساخت تصویر ناموفق بود. چند دقیقه دیگر دوباره امتحان کنید.';
      await this.repo.update(id, { status: 'failed', error: message });
    }
  }

  private publicView(v: Visualization) {
    return {
      id: v.id,
      status: v.status,
      style: v.style,
      finish: v.finish,
      handle: v.handle,
      kitchenUrl: this.storage.urlFor(v.kitchenKey),
      resultUrl: v.resultKey ? this.storage.urlFor(v.resultKey) : null,
      error: v.error,
      createdAt: v.createdAt,
    };
  }

  async getForOwner(id: string, token: string) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException('نتیجه پیدا نشد.');
    const a = Buffer.from(row.accessToken);
    const b = Buffer.from(token ?? '');
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new ForbiddenException();
    return this.publicView(row);
  }

  async adminList() {
    const rows = await this.repo.find({ order: { createdAt: 'DESC' }, take: 200 });
    return rows.map((v) => ({
      ...this.publicView(v),
      notes: v.notes,
      contactName: v.contactName,
      contactPhone: v.contactPhone,
      source: v.source,
    }));
  }

  async remove(id: string) {
    const res = await this.repo.delete(id);
    if (!res.affected) throw new NotFoundException('نتیجه پیدا نشد.');
    return { ok: true };
  }
}
