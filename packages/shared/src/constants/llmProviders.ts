import type { LLMProvider } from '../types/llm';

export const LLM_PROVIDERS: LLMProvider[] = [
  {
    id: 'anthropic',
    name: 'Claude',
    models: [
      {
        id: 'claude-sonnet-4-20250514',
        name: 'Claude Sonnet 4',
        contextWindow: 200000,
        maxOutputTokens: 8192,
      },
      {
        id: 'claude-opus-4-0-20250115',
        name: 'Claude Opus 4',
        contextWindow: 200000,
        maxOutputTokens: 8192,
      },
    ],
    requiresKey: true,
    supportsStreaming: true,
  },
  {
    id: 'openai',
    name: 'ChatGPT',
    models: [
      {
        id: 'gpt-4o',
        name: 'GPT-4o',
        contextWindow: 128000,
        maxOutputTokens: 4096,
      },
      {
        id: 'gpt-4-turbo',
        name: 'GPT-4 Turbo',
        contextWindow: 128000,
        maxOutputTokens: 4096,
      },
      {
        id: 'o1-preview',
        name: 'o1 Preview',
        contextWindow: 128000,
        maxOutputTokens: 32768,
      },
    ],
    requiresKey: true,
    supportsStreaming: true,
  },
  {
    id: 'google',
    name: 'Gemini',
    models: [
      {
        id: 'gemini-2.0-flash',
        name: 'Gemini 2.0 Flash',
        contextWindow: 1000000,
        maxOutputTokens: 8192,
      },
      {
        id: 'gemini-1.5-pro',
        name: 'Gemini 1.5 Pro',
        contextWindow: 2000000,
        maxOutputTokens: 8192,
      },
    ],
    requiresKey: true,
    supportsStreaming: true,
  },
  {
    id: 'ollama',
    name: 'Local (Ollama)',
    models: [
      {
        id: 'llama3',
        name: 'Llama 3',
        contextWindow: 8192,
        maxOutputTokens: 4096,
      },
      {
        id: 'mistral',
        name: 'Mistral',
        contextWindow: 8192,
        maxOutputTokens: 4096,
      },
      {
        id: 'mixtral',
        name: 'Mixtral',
        contextWindow: 32000,
        maxOutputTokens: 4096,
      },
    ],
    requiresKey: false,
    supportsStreaming: true,
    endpoint: 'http://localhost:11434',
  },
];

export const getProviderById = (id: string): LLMProvider | undefined => {
  return LLM_PROVIDERS.find((p) => p.id === id);
};

export const getModelById = (providerId: string, modelId: string) => {
  const provider = getProviderById(providerId);
  return provider?.models.find((m) => m.id === modelId);
};

export const DEFAULT_PROVIDER = 'anthropic';
export const DEFAULT_MODEL = 'claude-sonnet-4-20250514';
export const DEFAULT_TEMPERATURE = 0.7;
export const DEFAULT_MAX_TOKENS = 4096;
