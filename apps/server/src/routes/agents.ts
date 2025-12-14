import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import type { Persona, AvatarType } from '@warroom/shared';
import { llmService } from '../services/llm/index.js';

const router = Router();

// Avatar types for random selection
const avatarTypes: AvatarType[] = ['owl', 'fox', 'bear', 'hawk', 'lion', 'rabbit', 'wolf', 'badger', 'elephant'];
const colors = ['#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#84cc16', '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#6366f1'];

interface LinkedInProfile {
  name: string;
  headline?: string;
  summary?: string;
  experience?: string[];
  skills?: string[];
}

async function fetchLinkedInProfile(url: string): Promise<LinkedInProfile> {
  // Note: Direct LinkedIn scraping is against their ToS
  // In production, you would use LinkedIn API with proper OAuth
  // For now, we'll extract the username and create a prompt for the LLM

  const usernameMatch = url.match(/linkedin\.com\/in\/([^\/\?]+)/);
  if (!usernameMatch) {
    throw new Error('Invalid LinkedIn URL format');
  }

  const username = usernameMatch[1];

  // Return minimal info - the LLM will need to work with what we provide
  return {
    name: username.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
  };
}

async function generatePersonaWithLLM(profileInfo: {
  name: string;
  role?: string;
  company?: string;
  expertise?: string[];
  background?: string;
  linkedinUrl?: string;
}): Promise<Persona> {
  const prompt = `Generate a professional persona for an AI agent based on this profile:

Name: ${profileInfo.name}
${profileInfo.role ? `Role/Title: ${profileInfo.role}` : ''}
${profileInfo.company ? `Company: ${profileInfo.company}` : ''}
${profileInfo.expertise?.length ? `Expertise: ${profileInfo.expertise.join(', ')}` : ''}
${profileInfo.background ? `Background: ${profileInfo.background}` : ''}
${profileInfo.linkedinUrl ? `LinkedIn: ${profileInfo.linkedinUrl}` : ''}

Generate a JSON object with these exact fields:
{
  "personality": "3-5 word description of their personality traits",
  "speakingStyle": "How they communicate - their tone, approach, what they reference",
  "focus": "What they prioritize and pay attention to in discussions",
  "expertise": ["array", "of", "expertise", "areas"],
  "suggestedRole": "Their professional role/title if not provided"
}

Make the persona realistic and professional. If this appears to be a real person based on the LinkedIn URL, try to infer their likely personality from their role and industry.

Return ONLY the JSON object, no other text.`;

  try {
    let fullResponse = '';

    for await (const chunk of llmService.generateStream({
      provider: 'anthropic',
      model: 'claude-sonnet-4-20250514',
      messages: [{ role: 'user', content: prompt }],
      systemPrompt: 'You are a helpful assistant that generates professional personas. Return only valid JSON.',
      temperature: 0.7,
      maxTokens: 500,
    })) {
      fullResponse += chunk.content;
    }

    // Extract JSON from response
    const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse LLM response');
    }

    const generated = JSON.parse(jsonMatch[0]);

    const persona: Persona = {
      id: `custom-${uuid()}`,
      name: profileInfo.name,
      role: profileInfo.role || generated.suggestedRole || 'Professional',
      avatar: avatarTypes[Math.floor(Math.random() * avatarTypes.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      personality: generated.personality || 'Professional, knowledgeable, engaged',
      speakingStyle: generated.speakingStyle || 'Clear and articulate',
      focus: generated.focus || 'Practical outcomes and results',
      expertise: generated.expertise || profileInfo.expertise || [],
    };

    return persona;
  } catch (error) {
    console.error('LLM generation error:', error);
    // Fallback to basic persona
    return {
      id: `custom-${uuid()}`,
      name: profileInfo.name,
      role: profileInfo.role || 'Professional',
      avatar: avatarTypes[Math.floor(Math.random() * avatarTypes.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      personality: 'Professional, knowledgeable, engaged',
      speakingStyle: 'Clear and articulate, draws from professional experience',
      focus: profileInfo.expertise?.join(', ') || 'Professional expertise',
      expertise: profileInfo.expertise || [],
    };
  }
}

// Generate agent from LinkedIn URL
router.post('/generate-from-linkedin', async (req, res) => {
  try {
    const { linkedinUrl } = req.body;

    if (!linkedinUrl) {
      return res.status(400).json({ error: 'LinkedIn URL is required' });
    }

    // Validate URL format
    if (!linkedinUrl.includes('linkedin.com/in/')) {
      return res.status(400).json({ error: 'Invalid LinkedIn profile URL' });
    }

    // Fetch profile info (limited without API access)
    const profile = await fetchLinkedInProfile(linkedinUrl);

    // Generate persona using LLM
    const persona = await generatePersonaWithLLM({
      ...profile,
      linkedinUrl,
    });

    res.json(persona);
  } catch (error) {
    console.error('Error generating from LinkedIn:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to generate agent'
    });
  }
});

// Generate agent from manual profile
router.post('/generate-from-profile', async (req, res) => {
  try {
    const { name, role, company, expertise, background, avatar, color } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // Generate persona using LLM
    const persona = await generatePersonaWithLLM({
      name,
      role,
      company,
      expertise,
      background,
    });

    // Override avatar and color if provided
    if (avatar) persona.avatar = avatar;
    if (color) persona.color = color;

    res.json(persona);
  } catch (error) {
    console.error('Error generating from profile:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to generate agent'
    });
  }
});

export default router;
