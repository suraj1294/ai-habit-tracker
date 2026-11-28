import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { parseJSON } from "./parse-json";

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

@Injectable()
export class ZAIService {
  private readonly logger = new Logger(ZAIService.name);
  private readonly apiKey: string | undefined;
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly thinkingType: string | undefined;
  private readonly temperature: number;
  private readonly maxTokens: number;

  constructor(private configService: ConfigService) {
    this.apiKey = configService.get<string>("Z_API_KEY");
    this.baseUrl =
      configService.get<string>("Z_BASE_URL") || "https://api.z.ai/api/paas/v4";
    this.model = configService.get<string>("Z_MODEL") || "glm-5.3";
    this.thinkingType =
      configService.get<string>("ZAI_THINKING_TYPE")?.trim() || undefined;
    this.temperature = this.parseNumber("ZAI_TEMPERATURE") ?? 0.2;
    this.maxTokens = this.parseNumber("ZAI_MAX_TOKENS") ?? 1024;
  }

  get isEnabled(): boolean {
    return !!this.apiKey;
  }

  get parseJSON(): typeof parseJSON {
    return parseJSON;
  }

  async chatCompletion({
    system,
    user,
    temperature,
  }: {
    system: string;
    user: string;
    temperature?: number;
  }): Promise<{ ok: boolean; content: string }> {
    if (!this.apiKey) {
      return {
        ok: false,
        content:
          "AI features are disabled — set Z_API_KEY in the backend .env to enable real AI responses. Meanwhile here is a placeholder reply.",
      };
    }
    try {
      const res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          temperature: temperature ?? this.temperature,
          max_tokens: this.maxTokens,
          ...(this.thinkingType
            ? { thinking: { type: this.thinkingType } }
            : {}),
        }),
      });

      const data = (await res.json()) as ChatCompletionResponse;

      if (!res.ok) {
        this.logger.error(
          `Z.AI error ${res.status}: ${data.error?.message || res.statusText}`,
        );
        return {
          ok: false,
          content: "AI request failed. Please try again later.",
        };
      }

      return {
        ok: true,
        content: (data.choices?.[0]?.message?.content || "").trim(),
      };
    } catch (err) {
      this.logger.error(`Z.AI error: ${(err as Error).message}`);
      return {
        ok: false,
        content: "AI request failed. Please try again later.",
      };
    }
  }

  private parseNumber(key: string): number | undefined {
    const raw = this.configService.get<string>(key)?.trim();
    if (!raw) return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  }
}
