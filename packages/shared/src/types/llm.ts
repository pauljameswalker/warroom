export interface LLMProvider {
  id: string;
  name: string;
  models: LLMModel[];
  requiresKey: boolean;
  supportsStreaming: boolean;
  endpoint?: string;
}

export interface LLMModel {
  id: string;
  name: string;
  contextWindow: number;
  maxOutputTokens: number;
}

export interface GenerateParams {
  systemPrompt: string;
  messages: LLMMessage[];
  temperature: number;
  maxTokens: number;
  stream: boolean;
}

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  finishReason: 'stop' | 'length' | 'error';
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface LLMStreamChunk {
  content: string;
  isComplete: boolean;
}

export interface APIKeyValidation {
  provider: string;
  isValid: boolean;
  error?: string;
}
