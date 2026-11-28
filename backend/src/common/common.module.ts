import { Module, Global } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
//import { GeminiService } from "./utils/gemini.service";
import { ZAIService } from "./utils/z-ai.service";

@Global()
@Module({
  imports: [ConfigModule],
  providers: [ZAIService],
  exports: [ZAIService],
})
export class CommonModule {}
