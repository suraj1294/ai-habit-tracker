import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { parseJSON } from './parse-json';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private client: GoogleGenAI | null = null;
  private model: string;

  constructor(private configService: ConfigService) {
    const apiKey = configService.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.client = new GoogleGenAI({ apiKey });
    }
    this.model = configService.get<string>('GEMINI_MODEL') || 'gemini-2.5-flash';
  }

  get isEnabled(): boolean {
    return this.client !== null;
  }

  get parseJSON(): typeof parseJSON {
    return parseJSON;
  }

  async chatCompletion({
    system,
    user,
    temperature = 0.7,
  }: {
    system: string;
    user: string;
    temperature?: number;
  }): Promise<{ ok: boolean; content: string }> {
    if (!this.client) {
      return {
        ok: false,
        content:
          'AI features are disabled — set GEMINI_API_KEY in the backend .env to enable real AI responses. Meanwhile here is a placeholder reply.',
      };
    }
    try {
      const res = await this.client.models.generateContent({
        model: this.model,
        contents: user,
        config: {
          systemInstruction: system,
          temperature,
        },
      });
      return { ok: true, content: (res.text || '').trim() };
    } catch (err) {
      this.logger.error(`AI error: ${(err as Error).message}`);
      return { ok: false, content: 'AI request failed. Please try again later.' };
    }
  }
}
