import { GoogleGenerativeAI } from '@google/generative-ai';
import type { LLMStreamChunk } from '@warroom/shared';

interface GenerateParams {
  model: string;
  systemPrompt: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  temperature: number;
  maxTokens: number;
}

export class GeminiProvider {
  private client: GoogleGenerativeAI | null = null;

  private getClient(): GoogleGenerativeAI {
    if (!this.client) {
      const apiKey = process.env.GOOGLE_AI_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_AI_API_KEY not configured');
      }
      this.client = new GoogleGenerativeAI(apiKey);
    }
    return this.client;
  }

  async *generateStream(params: GenerateParams): AsyncGenerator<LLMStreamChunk> {
    const client = this.getClient();

    try {
      const model = client.getGenerativeModel({
        model: params.model,
        generationConfig: {
          temperature: params.temperature,
          maxOutputTokens: params.maxTokens,
        },
        systemInstruction: params.systemPrompt,
      });

      // Convert messages to Gemini format
      const history = params.messages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const lastMessage = params.messages[params.messages.length - 1];

      const chat = model.startChat({ history });
      const result = await chat.sendMessageStream(lastMessage?.content || 'Continue');

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield {
            content: text,
            isComplete: false,
          };
        }
      }

      yield { content: '', isComplete: true };
    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const testClient = new GoogleGenerativeAI(apiKey);
      const model = testClient.getGenerativeModel({ model: 'gemini-pro' });
      await model.generateContent('test');
      return true;
    } catch {
      return false;
    }
  }
}
