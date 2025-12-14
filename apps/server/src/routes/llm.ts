import { Router } from 'express';
import { llmService } from '../services/llm/index.js';

export const llmRouter = Router();

// Validate API key
llmRouter.post('/validate', async (req, res, next) => {
  try {
    const { provider, apiKey } = req.body;
    const isValid = await llmService.validateApiKey(provider, apiKey);
    res.json({ provider, isValid });
  } catch (error) {
    next(error);
  }
});

// Generate completion (streaming)
llmRouter.post('/generate', async (req, res, next) => {
  try {
    const { provider, model, systemPrompt, messages, temperature, maxTokens } = req.body;

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = llmService.generateStream({
      provider,
      model,
      systemPrompt,
      messages,
      temperature: temperature ?? 0.7,
      maxTokens: maxTokens ?? 4096,
    });

    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    // Send error via SSE
    res.write(`data: ${JSON.stringify({ error: (error as Error).message })}\n\n`);
    res.end();
  }
});

// Get available providers and models
llmRouter.get('/providers', (_, res) => {
  const providers = llmService.getAvailableProviders();
  res.json({ providers });
});
