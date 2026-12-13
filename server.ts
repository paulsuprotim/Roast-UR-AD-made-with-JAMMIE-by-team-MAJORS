import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  normalizeRoastResult,
  validateAdSubmission,
  type RawGeminiRoastPayload,
} from './src/lib/rubric.ts';
import type { InputMode } from './src/types/roast.ts';

const PORT = Number(process.env.PORT) || 3000;

function getSafeWaitlistUrl(): string | null {
  const raw = process.env.JAMMIE_WAITLIST_URL?.trim();
  if (!raw) return null;
  if (raw.startsWith('https://') || raw.startsWith('http://')) {
    return raw;
  }
  return null;
}

function isAiKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ROAST_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      description: 'A punchy 1-sentence editorial verdict on the ad creative.',
    },
    roastLine: {
      type: Type.STRING,
      description:
        'One funny, clever roast line aimed strictly at the advertisement creative (never insulting the creator).',
    },
    worksWell: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly two specific things that work well in this ad.',
    },
    needsWork: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Exactly two specific things that need improvement in this ad.',
    },
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description:
              'One of: hook, clarity, relevance, visual, cta.',
          },
          score: {
            type: Type.NUMBER,
            description: 'Score from 0 to 10 (can include one decimal, e.g. 7.5).',
          },
          explanation: {
            type: Type.STRING,
            description:
              'Specific, practical 1-2 sentence explanation tied directly to the ad.',
          },
        },
        required: ['id', 'score', 'explanation'],
      },
      description: 'Category evaluations matching the requested rubric IDs.',
    },
    improvedHeadline: {
      type: Type.STRING,
      description: 'A sharper, scroll-stopping improved headline based strictly on the real product/offer.',
    },
    improvedCopy: {
      type: Type.STRING,
      description:
        'Rewritten advertisement copy that improves clarity, hook, and persuasion without inventing unverified product claims.',
    },
    improvedCta: {
      type: Type.STRING,
      description: 'A stronger, low-friction call-to-action.',
    },
    creativeDirection: {
      type: Type.STRING,
      description:
        'Concrete visual/layout/formatting creative direction for the improved ad.',
    },
    whatChangedSummary: {
      type: Type.STRING,
      description:
        'Brief 1-2 sentence explanation of what changed in the improved version and why.',
    },
  },
  required: [
    'verdict',
    'roastLine',
    'worksWell',
    'needsWork',
    'categories',
    'improvedHeadline',
    'improvedCopy',
    'improvedCta',
    'creativeDirection',
    'whatChangedSummary',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/config', (_req, res) => {
    res.json({
      jammieWaitlistUrl: getSafeWaitlistUrl(),
      jammieWebsiteUrl: 'https://jammie.ai/',
      analyticsMode: 'local-demo',
      aiConfigured: isAiKeyConfigured(),
    });
  });

  app.post('/api/roast', async (req, res) => {
    try {
      const body = req.body ?? {};
      const mode: InputMode =
        body.mode === 'image' || body.mode === 'copy' || body.mode === 'both'
          ? body.mode
          : 'both';
      const copy = typeof body.copy === 'string' ? body.copy.trim() : '';
      const brandName =
        typeof body.brandName === 'string' ? body.brandName.trim() : '';
      const targetAudience =
        typeof body.targetAudience === 'string'
          ? body.targetAudience.trim()
          : '';
      const goal = typeof body.goal === 'string' ? body.goal.trim() : '';
      const imageBase64 =
        typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const imageMimeType =
        typeof body.imageMimeType === 'string' ? body.imageMimeType.trim() : '';

      const hasImage = Boolean(imageBase64 && imageMimeType);
      const estimatedBytes = hasImage
        ? Math.ceil((imageBase64.length * 3) / 4)
        : null;

      const validation = validateAdSubmission({
        mode,
        copy,
        hasImage,
        mimeType: imageMimeType || null,
        fileSizeBytes: estimatedBytes,
      });

      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      if (
        hasImage &&
        !ALLOWED_IMAGE_MIME_TYPES.includes(
          imageMimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
        )
      ) {
        res.status(400).json({
          error: 'Unsupported image format. Please use JPG, PNG, or WEBP.',
        });
        return;
      }

      if (!isAiKeyConfigured()) {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI ad roasting.',
        });
        return;
      }

      const isTextOnly = mode === 'copy';
      const contextLines = [
        `Submission Mode: ${mode}`,
        brandName ? `Brand Name: ${brandName}` : 'Brand Name: Not specified',
        targetAudience
          ? `Target Audience: ${targetAudience}`
          : 'Target Audience: Not specified',
        goal ? `Advertising Goal: ${goal}` : 'Advertising Goal: Not specified',
        copy ? `Advertisement Copy:\n"""\n${copy}\n"""` : 'Advertisement Copy: None provided (evaluate the uploaded ad visual directly).',
      ];

      const rubricInstruction = isTextOnly
        ? 'This is a TEXT-ONLY submission. Evaluate ONLY these 4 categories in `categories`: "hook" (25%), "clarity" (20%), "relevance" (20%), and "cta" (20%). Do NOT evaluate "visual" or pretend to see an image.'
        : 'Evaluate ALL 5 categories in `categories`: "hook" (25%), "clarity" (20%), "relevance" (20%), "visual" (15%), and "cta" (20%). Inspect the uploaded advertisement image carefully alongside any copy provided.';

      const promptText = [
        'Analyse and roast the following advertisement.',
        '',
        ...contextLines,
        '',
        rubricInstruction,
        '',
        'Rules:',
        '1. Be witty, entertaining, and sharp — roast the advertisement, NEVER insult the person or creator.',
        '2. Give genuinely useful, concrete creative feedback and actionable fixes.',
        '3. Do NOT invent product features, discounts, pricing, ingredients, or claims not present in the submitted ad.',
        '4. Do NOT claim to know real-world sales, clicks, conversions, or campaign outcomes.',
        '5. Keep worksWell to 2 crisp bullets and needsWork to 2 crisp bullets.',
      ].join('\n');

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (hasImage && !isTextOnly) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const ai = createGeminiClient();

      let responseText: string | undefined;
      let lastError: unknown;

      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: { parts },
            config: {
              systemInstruction:
                'You are Roast UR AD, a witty senior creative director and conversion copy editor. You deliver sharp, playful roasts of advertisements paired with practical, honest creative improvements. Never insult the user, never invent unverified product claims, and never fabricate real-world performance stats.',
              responseMimeType: 'application/json',
              responseSchema: ROAST_RESPONSE_SCHEMA,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          responseText = response.text;
          if (responseText) break;
        } catch (err) {
          lastError = err;
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 600));
          }
        }
      }

      if (!responseText) {
        throw lastError instanceof Error
          ? lastError
          : new Error('Empty response from Gemini AI.');
      }

      const parsed = JSON.parse(responseText) as RawGeminiRoastPayload;
      const result = normalizeRoastResult(
        parsed,
        mode,
        `roast_${crypto.randomBytes(5).toString('hex')}`
      );

      res.json({ result });
    } catch (error) {
      console.error('Error in POST /api/roast:', error);
      const message =
        error instanceof Error ? error.message : 'Unexpected server error.';

      if (
        message.includes('API_KEY_INVALID') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('403')
      ) {
        res.status(403).json({
          error:
            'The server Gemini API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error:
            'AI rate limit reached right now. Please wait a moment and try roasting again.',
        });
        return;
      }

      res.status(500).json({
        error:
          'We could not complete your ad roast right now. Your inputs are safe — please try again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Roast UR AD server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Roast UR AD server:', err);
  process.exit(1);
});
