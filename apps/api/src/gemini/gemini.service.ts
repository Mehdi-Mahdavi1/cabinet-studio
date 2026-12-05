import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import sharp from 'sharp';

export type ImageInput = { data: Buffer; mimeType: string };

@Injectable()
export class GeminiService {
  private readonly log = new Logger(GeminiService.name);
  private readonly client: GoogleGenAI | null;
  private readonly model: string;
  private readonly mock: boolean;

  constructor(config: ConfigService) {
    const key = config.get<string>('GEMINI_API_KEY');
    this.client = key ? new GoogleGenAI({ apiKey: key }) : null;
    this.model = config.get<string>('GEMINI_IMAGE_MODEL') ?? 'gemini-3.1-flash-image';
    // Dev-only: lets you build and test the whole flow without spending API credits.
    this.mock = config.get('GEMINI_MOCK') === 'true' && config.get('NODE_ENV') !== 'production';
    if (this.mock) this.log.warn('GEMINI_MOCK is on: results are fake (tinted copies of the input).');
    if (!key && !this.mock) this.log.warn('GEMINI_API_KEY is not set. Visualizer will fail until it is.');
  }

  /**
   * Sends the kitchen photo (and optional reference image) plus a prompt,
   * returns the edited image bytes.
   */
  async editImage(prompt: string, images: ImageInput[]): Promise<Buffer> {
    if (this.mock) {
      await new Promise((r) => setTimeout(r, 2500));
      return sharp(images[0].data).tint('#2e5b4a').modulate({ brightness: 1.05 }).png().toBuffer();
    }
    if (!this.client) throw new ServiceUnavailableException('سرویس هوش مصنوعی تنظیم نشده است.');

    const response = await this.client.models.generateContent({
      model: this.model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            ...images.map((img) => ({
              inlineData: { mimeType: img.mimeType, data: img.data.toString('base64') },
            })),
          ],
        },
      ],
      config: { responseModalities: ['IMAGE', 'TEXT'] },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find((p) => p.inlineData?.data);
    if (!imagePart?.inlineData?.data) {
      const text = parts.map((p) => p.text).filter(Boolean).join(' ');
      this.log.warn(`No image returned. Model said: ${text || '(nothing)'}`);
      throw new Error('NO_IMAGE_RETURNED');
    }
    return Buffer.from(imagePart.inlineData.data, 'base64');
  }
}
