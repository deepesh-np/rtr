import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';
import { buildPortfolioSystemInstruction } from './src/data/assistantPrompt';
import { PROFILE } from './src/data/portfolio';
import {
  buildChatPromptInput,
  sanitizeChatHistory,
  validateContactForm,
  type ContactFormValues,
} from './src/utils/portfolioLogic';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MESSAGES_FILE = path.resolve(process.cwd(), 'data', 'contact-messages.json');

interface StoredContactMessage {
  id: string;
  receivedAt: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  emailDelivered: boolean;
}

const memoryMessages: StoredContactMessage[] = [];

const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const SYSTEM_INSTRUCTION = buildPortfolioSystemInstruction();

async function persistContactMessage(record: StoredContactMessage): Promise<void> {
  memoryMessages.unshift(record);
  if (memoryMessages.length > 200) {
    memoryMessages.length = 200;
  }

  try {
    await fs.mkdir(path.dirname(MESSAGES_FILE), { recursive: true });
    let existing: StoredContactMessage[] = [];
    try {
      const raw = await fs.readFile(MESSAGES_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch {
      existing = [];
    }
    const updated = [record, ...existing].slice(0, 200);
    await fs.writeFile(MESSAGES_FILE, JSON.stringify(updated, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist contact message to disk:', err instanceof Error ? err.message : 'unknown');
  }
}

async function trySendViaResend(record: StoredContactMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || 'onboarding@resend.dev';
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || PROFILE.email;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: record.email,
        subject: record.subject || `Portfolio Inquiry from ${record.name}`,
        text: [
          `New message from your portfolio (${PROFILE.brand})`,
          `Reference: ${record.id}`,
          `From: ${record.name} <${record.email}>`,
          '',
          record.message,
        ].join('\n'),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function getApiErrorStatus(err: unknown): number {
  if (err && typeof err === 'object') {
    const maybeStatus = (err as { status?: unknown; code?: unknown }).status;
    if (typeof maybeStatus === 'number' && maybeStatus >= 400 && maybeStatus < 600) {
      return maybeStatus;
    }
  }
  return 502;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      chatConfigured: Boolean(ai),
      emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    });
  });

  app.post('/api/contact', async (req, res) => {
    const body = req.body as Partial<ContactFormValues> | undefined;
    const values: ContactFormValues = {
      name: typeof body?.name === 'string' ? body.name.trim() : '',
      email: typeof body?.email === 'string' ? body.email.trim() : '',
      subject: typeof body?.subject === 'string' ? body.subject.trim().slice(0, 160) : '',
      message: typeof body?.message === 'string' ? body.message.trim().slice(0, 4000) : '',
    };

    const errors = validateContactForm(values);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Please check the highlighted fields.', fieldErrors: errors });
      return;
    }

    const record: StoredContactMessage = {
      id: `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      receivedAt: new Date().toISOString(),
      name: values.name,
      email: values.email,
      subject: values.subject || `Portfolio Inquiry from ${values.name}`,
      message: values.message,
      emailDelivered: false,
    };

    record.emailDelivered = await trySendViaResend(record);
    await persistContactMessage(record);

    res.status(201).json({
      id: record.id,
      receivedAt: record.receivedAt,
      emailDelivered: record.emailDelivered,
      message: record.emailDelivered
        ? `Your message has been sent directly to ${PROFILE.email}.`
        : `Your message has been recorded (ref ${record.id}). You can also open your email app or copy the draft below to email ${PROFILE.email} directly.`,
    });
  });

  app.post('/api/chat', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error:
          'The Portfolio Assistant is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const history = sanitizeChatHistory(req.body?.messages);
    if (history.length === 0 || history[history.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please enter a message to ask the assistant.' });
      return;
    }

    const promptInput = buildChatPromptInput(history);

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: promptInput,
          system_instruction: SYSTEM_INSTRUCTION,
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
        });

        const reply = interaction.output_text?.trim();
        if (!reply) {
          res.status(502).json({
            error: 'The assistant returned an empty response. Please try asking again.',
          });
          return;
        }

        res.json({ reply });
        return;
      } catch (err) {
        const status = getApiErrorStatus(err);
        const msg = err instanceof Error ? err.message : 'Upstream assistant error';

        if (attempt === 0 && (status === 429 || status >= 500)) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }

        if (status === 403 || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
          res.status(status).json({
            error:
              'Unable to reach the assistant. Please check the API key configured in Settings > Secrets.',
          });
          return;
        }

        if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
          res.status(429).json({
            error: 'The assistant is momentarily rate-limited. Please wait a few seconds and try again.',
          });
          return;
        }

        res.status(status).json({
          error: 'Could not generate a response right now. Please try again in a moment.',
        });
        return;
      }
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
