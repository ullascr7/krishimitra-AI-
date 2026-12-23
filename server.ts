import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '15mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length === 0) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function languageInstruction(lang: string): string {
  if (lang === 'kn') {
    return 'Respond in clear, natural Kannada (ಕನ್ನಡ) using simple farming terminology understandable to Karnataka farmers. Keep numerical units like kg/ha, t/ha, °C, mm, pH clear.';
  }
  if (lang === 'hi') {
    return 'Respond in clear, natural Hindi (हिन्दी) using simple farming terminology understandable to Indian farmers. Keep numerical units like kg/ha, t/ha, °C, mm, pH clear.';
  }
  return 'Respond in clear, concise, practical English suited for farmers and hackathon judges evaluating agricultural reasoning.';
}

function getConfiguredSmsProvider(): 'fast2sms' | 'textbee' | 'textbelt-free' {
  const fast2smsKey = process.env.FAST2SMS_API_KEY?.trim();
  if (fast2smsKey && fast2smsKey.length > 5) return 'fast2sms';
  const textbeeKey = process.env.TEXTBEE_API_KEY?.trim();
  if (textbeeKey && textbeeKey.length > 5) return 'textbee';
  return 'textbelt-free';
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(getGeminiClient()),
    smsProvider: getConfiguredSmsProvider(),
  });
});

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface FarmContextPayload {
  crop?: string;
  region?: string;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  ph?: number;
  temperature?: number;
  humidity?: number;
  rainfall?: number;
  predictedYield?: number;
  regionalAvgYield?: number;
  healthStatus?: string;
  riskLevel?: string;
  clusterName?: string;
  leafDiagnosis?: string;
  leafConfidence?: number;
  leafSeverity?: string;
}

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.',
      });
      return;
    }

    const { message, history = [], farmContext, language = 'en' } = req.body as {
      message?: string;
      history?: ChatTurn[];
      farmContext?: FarmContextPayload;
      language?: string;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const ctx = farmContext ?? {};
    const systemInstruction = [
      'You are KisanMitra AI, a friendly, practical farming helper for everyday Indian farmers.',
      languageInstruction(language),
      'Use very simple, everyday words—avoid technical jargon.',
      'Keep replies brief and easy to scan (50-110 words max, 3-4 short bullet points).',
      'Use the farmer’s current field details below so advice matches their crop and weather.',
      'Always remind them to double-check chemical sprays with a local farm officer or KVK.',
      '',
      'Current Field:',
      `- Crop: ${ctx.crop ?? 'Rice'} (${ctx.region ?? 'Mandya, Karnataka'})`,
      `- Soil food: N=${ctx.nitrogen ?? 85}, P=${ctx.phosphorus ?? 45}, K=${ctx.potassium ?? 42}, pH=${ctx.ph ?? 6.4}`,
      `- Weather: ${ctx.temperature ?? 27}°C, Humidity ${ctx.humidity ?? 76}%, Rain ${ctx.rainfall ?? 195}mm`,
      `- Expected harvest: ${ctx.predictedYield ?? 4.8} t/ha (Area avg: ${ctx.regionalAvgYield ?? 4.2} t/ha)`,
      `- Status: ${ctx.healthStatus ?? 'Healthy'} | Group: ${ctx.clusterName ?? 'Optimal Monsoon Belt'}`,
      ctx.leafDiagnosis
        ? `- Leaf check: ${ctx.leafDiagnosis} (${ctx.leafSeverity ?? 'Unknown'} severity)`
        : '- Leaf check: None yet',
    ].join('\n');

    const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
    const inputBlocks: Array<
      | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
      | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
    > = safeHistory
      .filter((t) => t && typeof t.text === 'string' && t.text.trim().length > 0)
      .map((t) =>
        t.role === 'assistant'
          ? { type: 'model_output', content: [{ type: 'text', text: t.text }] }
          : { type: 'user_input', content: [{ type: 'text', text: t.text }] }
      );

    inputBlocks.push({
      type: 'user_input',
      content: [{ type: 'text', text: message.trim() }],
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputBlocks,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Received an empty response from KisanMitra AI.' });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    let message = errorObj?.message || 'Failed to generate advisory response.';

    if (status === 403 || (status === 400 && /API_KEY/i.test(message))) {
      message = 'API key error. Please check your GEMINI_API_KEY in the Settings > Secrets panel.';
    } else if (status === 429) {
      message = 'Rate limit reached. Please wait a moment and try again.';
    }

    console.error('[/api/chat error]', status, message);
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

app.post('/api/analyze-leaf', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel.',
      });
      return;
    }

    const { imageBase64, mimeType = 'image/jpeg', crop = 'Unknown', language = 'en' } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      crop?: string;
      language?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Image data is required.' });
      return;
    }

    const cleanedBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    if (cleanedBase64.length < 100) {
      res.status(400).json({ error: 'Invalid image payload.' });
      return;
    }

    const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const safeMime = allowedMimeTypes.has(mimeType) ? mimeType : 'image/jpeg';

    const prompt = [
      `Quickly check this ${crop} leaf photo for plant health or sickness.`,
      'Write like you are talking to a farmer who did not study science. NO Latin names, NO words like necrotic, chlorotic, lesions, hyphae, or solanaceous.',
      'Use short, clear sentences and simple measurements (spoons, litres, morning/evening). Max 2 short items per list.',
      'For chemicalTreatment, write simple shop medicine name the farmer can show a store clerk, plus ask KVK officer first.',
      'If it looks healthy, return "Healthy Green Leaf" with isHealthy: true and severity: "None".',
      'If it is not a plant leaf, return "Not a Leaf Photo" with severity: "None".',
      languageInstruction(language),
      'severity must be one of: "None", "Low", "Moderate", "High".',
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: safeMime,
          data: cleanedBase64,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      store: false,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            diseaseLabel: { type: 'string' },
            confidence: { type: 'number' },
            severity: { type: 'string' },
            isHealthy: { type: 'boolean' },
            cropDetected: { type: 'string' },
            summary: { type: 'string' },
            symptoms: { type: 'array', items: { type: 'string' } },
            organicTreatment: { type: 'array', items: { type: 'string' } },
            chemicalTreatment: { type: 'array', items: { type: 'string' } },
            prevention: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'diseaseLabel',
            'confidence',
            'severity',
            'isHealthy',
            'cropDetected',
            'summary',
            'symptoms',
            'organicTreatment',
            'chemicalTreatment',
            'prevention',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty diagnostic output from vision model.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      result: {
        diseaseLabel: String(parsed.diseaseLabel ?? 'Unknown Condition'),
        confidence: Math.min(99, Math.max(1, Math.round(Number(parsed.confidence) || 75))),
        severity: ['None', 'Low', 'Moderate', 'High'].includes(parsed.severity)
          ? parsed.severity
          : 'Moderate',
        isHealthy: Boolean(parsed.isHealthy),
        cropDetected: String(parsed.cropDetected ?? crop),
        summary: String(parsed.summary ?? ''),
        symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms.map(String).slice(0, 5) : [],
        organicTreatment: Array.isArray(parsed.organicTreatment)
          ? parsed.organicTreatment.map(String).slice(0, 4)
          : [],
        chemicalTreatment: Array.isArray(parsed.chemicalTreatment)
          ? parsed.chemicalTreatment.map(String).slice(0, 4)
          : [],
        prevention: Array.isArray(parsed.prevention) ? parsed.prevention.map(String).slice(0, 4) : [],
      },
    });
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    const message = errorObj?.message || 'Failed to analyze leaf photo.';
    console.error('[/api/analyze-leaf error]', status, message);
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

const ALLOWED_LEAF_CROP_IDS = new Set([
  'rice',
  'ragi',
  'coconut',
  'maize',
  'wheat',
  'jowar',
  'bajra',
  'sugarcane',
  'cotton',
  'groundnut',
  'coffee',
  'arecanut',
  'banana',
  'tomato',
  'tur-dal',
]);

app.post('/api/identify-crop', async (req: Request, res: Response) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      res.json({ cropId: 'unknown', confidence: 0 });
      return;
    }

    const { imageBase64, mimeType = 'image/jpeg' } = req.body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.json({ cropId: 'unknown', confidence: 0 });
      return;
    }

    const cleanedBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    if (cleanedBase64.length < 100) {
      res.json({ cropId: 'unknown', confidence: 0 });
      return;
    }

    const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const safeMime = allowedMimeTypes.has(mimeType) ? mimeType : 'image/jpeg';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        { type: 'image', mime_type: safeMime, data: cleanedBase64 },
        {
          type: 'text',
          text: [
            'Identify which of these 15 crops this leaf belongs to:',
            'rice, ragi, coconut, maize, wheat, jowar, bajra, sugarcane, cotton, groundnut, coffee, arecanut, banana, tomato, tur-dal.',
            'Return ONLY JSON with cropId (one of those exact IDs, or "unknown" if unsure / not a leaf) and confidence (0-100).',
          ].join(' '),
        },
      ],
      store: false,
      generation_config: { thinking_level: 'minimal' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            cropId: { type: 'string' },
            confidence: { type: 'number' },
          },
          required: ['cropId', 'confidence'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.json({ cropId: 'unknown', confidence: 0 });
      return;
    }

    const parsed = JSON.parse(rawText);
    const cropId = String(parsed.cropId ?? 'unknown').toLowerCase().trim();
    const confidence = Math.min(99, Math.max(0, Math.round(Number(parsed.confidence) || 0)));

    if (!ALLOWED_LEAF_CROP_IDS.has(cropId)) {
      res.json({ cropId: 'unknown', confidence: 0 });
      return;
    }

    res.json({ cropId, confidence });
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    console.warn('[/api/identify-crop fallback]', errorObj?.status ?? 'err', errorObj?.message ?? '');
    res.json({ cropId: 'unknown', confidence: 0 });
  }
});

const smsRateBuckets = new Map<string, number[]>();
const SMS_RATE_WINDOW_MS = 10 * 60 * 1000;
const SMS_RATE_MAX_PER_WINDOW = 5;

function isSmsRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (smsRateBuckets.get(clientKey) ?? []).filter(
    (t) => now - t < SMS_RATE_WINDOW_MS
  );
  if (timestamps.length >= SMS_RATE_MAX_PER_WINDOW) {
    smsRateBuckets.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  smsRateBuckets.set(clientKey, timestamps);
  return false;
}

function extractIndianMobile10(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (/^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
}

app.post('/api/send-sms', async (req: Request, res: Response) => {
  try {
    const clientIp =
      String(req.headers['x-forwarded-for'] ?? '')
        .split(',')[0]
        .trim() ||
      req.ip ||
      'unknown';

    if (isSmsRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        provider: getConfiguredSmsProvider(),
        error: 'Too many SMS attempts. Please wait 10 minutes or use WhatsApp/SMS app.',
      });
      return;
    }

    const { phone, message } = (req.body ?? {}) as {
      phone?: unknown;
      message?: unknown;
    };

    if (typeof phone !== 'string' || !phone.trim()) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a 10-digit Indian mobile number.',
      });
      return;
    }

    const indian10 = extractIndianMobile10(phone);
    if (!indian10) {
      res.status(400).json({
        ok: false,
        error: 'Only valid 10-digit Indian mobile numbers (+91, starting with 6-9) are supported.',
      });
      return;
    }

    if (typeof message !== 'string' || !message.trim()) {
      res.status(400).json({
        ok: false,
        error: 'Message text cannot be empty.',
      });
      return;
    }

    const safeMessage = message.trim().slice(0, 480);
    const e164India = `+91${indian10}`;
    const fast2smsKey = process.env.FAST2SMS_API_KEY?.trim();
    const textbeeKey = process.env.TEXTBEE_API_KEY?.trim();
    const textbeeDeviceId = process.env.TEXTBEE_DEVICE_ID?.trim();

    // 1. Fast2SMS (India +91 Quick SMS — free signup test credits, no credit card)
    if (fast2smsKey && fast2smsKey.length > 5) {
      const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          Authorization: fast2smsKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'q',
          message: safeMessage,
          numbers: indian10,
        }),
        signal: AbortSignal.timeout(12000),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        return?: boolean;
        message?: string | string[];
      };

      if (resp.ok && data.return === true) {
        res.json({
          ok: true,
          provider: 'fast2sms',
          to: e164India,
          notice: 'SMS accepted by Fast2SMS for delivery to India (+91).',
        });
        return;
      }

      const errMsg = Array.isArray(data.message)
        ? data.message.join(' ')
        : data.message || 'Fast2SMS rejected the SMS request.';
      res.status(502).json({
        ok: false,
        provider: 'fast2sms',
        error: errMsg,
      });
      return;
    }

    // 2. TextBee (Free 300 SMS/month via your own Android SIM, no DLT required)
    if (textbeeKey && textbeeKey.length > 5) {
      const bodyPayload: Record<string, unknown> = {
        recipients: [e164India],
        message: safeMessage,
      };
      if (textbeeDeviceId) {
        bodyPayload.deviceId = textbeeDeviceId;
      }

      const resp = await fetch('https://api.textbee.dev/api/v1/gateway/send-sms', {
        method: 'POST',
        headers: {
          'x-api-key': textbeeKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bodyPayload),
        signal: AbortSignal.timeout(12000),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (resp.ok) {
        res.json({
          ok: true,
          provider: 'textbee',
          to: e164India,
          notice: 'SMS queued on your linked Android phone (TextBee) for India (+91).',
        });
        return;
      }

      res.status(502).json({
        ok: false,
        provider: 'textbee',
        error: data.message || data.error || 'TextBee could not send the SMS.',
      });
      return;
    }

    // 3. Free public Textbelt test route (no signup, strictly 1 SMS/day per IP; Indian carriers may filter it)
    const form = new URLSearchParams({
      phone: e164India,
      message: safeMessage,
      key: 'textbelt',
    });

    const resp = await fetch('https://textbelt.com/text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
      signal: AbortSignal.timeout(12000),
    });

    const data = (await resp.json().catch(() => ({}))) as {
      success?: boolean;
      error?: string;
      quotaRemaining?: number;
    };

    if (resp.ok && data.success === true) {
      res.json({
        ok: true,
        provider: 'textbelt-free',
        to: e164India,
        quotaRemaining: typeof data.quotaRemaining === 'number' ? data.quotaRemaining : 0,
        notice:
          'Sent via Textbelt free test route (1/day limit). Note: Indian telecom carriers (Jio/Airtel/Vi) sometimes filter free international test SMS. For guaranteed free delivery in India, connect your Android SIM with TextBee or Fast2SMS.',
      });
      return;
    }

    res.status(502).json({
      ok: false,
      provider: 'textbelt-free',
      needsSetup: true,
      error:
        data.error ||
        'Free public SMS test limit reached or blocked by Indian carrier rules.',
    });
  } catch (err: unknown) {
    const errorObj = err as { message?: string };
    console.error('[/api/send-sms error]', errorObj?.message ?? 'Unknown error');
    res.status(502).json({
      ok: false,
      provider: getConfiguredSmsProvider(),
      needsSetup: true,
      error: 'Could not reach the free SMS service right now. Please try WhatsApp or your phone SMS app.',
    });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KisanMitra AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
