import type { ProjectCategory, ProjectItem } from '../data/portfolio';

export interface SpotlightState {
  x: number;
  y: number;
  radius: number;
  opacity: number;
}

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export interface CardTilt {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

export function filterProjects(projects: ProjectItem[], category: ProjectCategory): ProjectItem[] {
  if (category === 'All') return projects;
  if (category === 'Featured') return projects.filter((p) => p.featured);
  return projects.filter((p) => p.categories.includes(category));
}

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please include a brief message (at least 10 characters).';
  }

  return errors;
}

export function buildMailtoUrl(values: ContactFormValues, toEmail: string): string {
  const subjectText = values.subject.trim() || `Portfolio Inquiry from ${values.name.trim()}`;
  const bodyLines = [
    values.message.trim(),
    '',
    `— ${values.name.trim()}`,
    `Reply to: ${values.email.trim()}`,
  ];
  const params = new URLSearchParams({
    subject: subjectText,
    body: bodyLines.join('\n'),
  });
  return `mailto:${toEmail}?${params.toString().replace(/\+/g, '%20')}`;
}

export function buildGmailComposeUrl(values: ContactFormValues, toEmail: string): string {
  const subjectText = values.subject.trim() || `Portfolio Inquiry from ${values.name.trim()}`;
  const bodyLines = [
    values.message.trim(),
    '',
    `— ${values.name.trim()}`,
    `Reply to: ${values.email.trim()}`,
  ];
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: toEmail,
    su: subjectText,
    body: bodyLines.join('\n'),
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  const clampedDt = Math.max(0, Math.min(dt, 0.1));
  return current + (target - current) * (1 - Math.exp(-lambda * clampedDt));
}

export function stepSpotlightState(
  current: SpotlightState,
  target: SpotlightState,
  dt: number,
  active: boolean
): SpotlightState {
  const posLambda = active ? 11.5 : 8.0;
  const radiusLambda = active ? 9.5 : 10.5;
  const opacityLambda = active ? 12.0 : 9.0;

  return {
    x: damp(current.x, target.x, posLambda, dt),
    y: damp(current.y, target.y, posLambda, dt),
    radius: damp(current.radius, target.radius, radiusLambda, dt),
    opacity: damp(current.opacity, target.opacity, opacityLambda, dt),
  };
}

export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 7
): CardTilt {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const px = Math.max(0, Math.min(1, (clientX - rect.left) / safeW));
  const py = Math.max(0, Math.min(1, (clientY - rect.top) / safeH));

  return {
    rotateX: Number(((0.5 - py) * 2 * maxDeg).toFixed(2)),
    rotateY: Number(((px - 0.5) * 2 * maxDeg).toFixed(2)),
    glareX: Number((px * 100).toFixed(1)),
    glareY: Number((py * 100).toFixed(1)),
  };
}

export function getActiveSectionId(
  scrollY: number,
  sections: Array<{ id: string; top: number }>,
  viewportHeight: number
): string {
  if (sections.length === 0) return 'home';
  const probe = scrollY + Math.min(260, viewportHeight * 0.32);
  let active = sections[0].id;
  for (const section of sections) {
    if (section.top <= probe) {
      active = section.id;
    } else {
      break;
    }
  }
  return active;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export function sanitizeChatHistory(raw: unknown, maxTurns = 12): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const valid: ChatTurn[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const role = (entry as { role?: unknown }).role;
    const content = (entry as { content?: unknown }).content;
    if ((role === 'user' || role === 'assistant') && typeof content === 'string') {
      const trimmed = content.trim();
      if (trimmed.length > 0) {
        valid.push({
          role,
          content: trimmed.slice(0, 1500),
        });
      }
    }
  }
  return valid.slice(-maxTurns);
}

export function buildChatPromptInput(history: ChatTurn[]): string {
  if (history.length === 0) return '';
  if (history.length === 1) return history[0].content;

  const prior = history.slice(0, -1);
  const latest = history[history.length - 1];
  const transcript = prior
    .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  return [
    'Conversation so far:',
    transcript,
    '',
    `Latest question from Visitor: ${latest.content}`,
    '',
    'Respond directly to the latest question in a concise, helpful tone.',
  ].join('\n');
}

export function formatContactDraft(values: ContactFormValues, toEmail: string): string {
  const subjectText = values.subject.trim() || `Portfolio Inquiry from ${values.name.trim()}`;
  return [
    `To: ${toEmail}`,
    `Subject: ${subjectText}`,
    `From: ${values.name.trim()} <${values.email.trim()}>`,
    '',
    values.message.trim(),
  ].join('\n');
}

export interface CommandSearchItem {
  id: string;
  label: string;
  description: string;
  group: string;
  keywords: string[];
}

export function filterCommandItems<T extends CommandSearchItem>(items: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  const tokens = q.split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const haystack = [item.label, item.description, item.group, ...item.keywords]
      .join(' ')
      .toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number
): number {
  const maxScroll = scrollHeight - viewportHeight;
  if (maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / maxScroll));
}

export function computeScrubberPoint(
  percent: number,
  width: number,
  height: number
): { x: number; y: number } {
  const t = Math.max(0, Math.min(1, percent / 100));
  const x = width * (0.12 + t * 0.76);
  const y = height * (0.48 - Math.sin(t * Math.PI) * 0.14);
  return { x, y };
}
