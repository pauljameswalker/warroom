import type { LLMProvider, LLMStreamChunk } from '@warroom/shared';
import { LLM_PROVIDERS } from '@warroom/shared';
import { AnthropicProvider } from './anthropicProvider.js';
import { OpenAIProvider } from './openaiProvider.js';
import { GeminiProvider } from './geminiProvider.js';
import { OllamaProvider } from './ollamaProvider.js';

interface GenerateParams {
  provider: string;
  model: string;
  systemPrompt: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  temperature: number;
  maxTokens: number;
}

interface BaseLLMProvider {
  generateStream(params: Omit<GenerateParams, 'provider'>): AsyncGenerator<LLMStreamChunk>;
  validateApiKey(apiKey: string): Promise<boolean>;
}

const providers: Record<string, BaseLLMProvider> = {
  anthropic: new AnthropicProvider(),
  openai: new OpenAIProvider(),
  google: new GeminiProvider(),
  ollama: new OllamaProvider(),
};

export const llmService = {
  async *generateStream(params: GenerateParams): AsyncGenerator<LLMStreamChunk> {
    const provider = providers[params.provider];
    if (!provider) {
      throw new Error(`Unknown provider: ${params.provider}`);
    }

    yield* provider.generateStream({
      model: params.model,
      systemPrompt: params.systemPrompt,
      messages: params.messages,
      temperature: params.temperature,
      maxTokens: params.maxTokens,
    });
  },

  async validateApiKey(providerId: string, apiKey: string): Promise<boolean> {
    const provider = providers[providerId];
    if (!provider) {
      return false;
    }
    return provider.validateApiKey(apiKey);
  },

  getAvailableProviders(): LLMProvider[] {
    return LLM_PROVIDERS.map((p) => ({
      ...p,
      // Check if API key is configured
      isConfigured: this.isProviderConfigured(p.id),
    }));
  },

  isProviderConfigured(providerId: string): boolean {
    switch (providerId) {
      case 'anthropic':
        return !!process.env.ANTHROPIC_API_KEY;
      case 'openai':
        return !!process.env.OPENAI_API_KEY;
      case 'google':
        return !!process.env.GOOGLE_AI_API_KEY;
      case 'ollama':
        return true; // Local, no key needed
      default:
        return false;
    }
  },
};
