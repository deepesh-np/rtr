import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, RotateCcw, Send, Sparkles, Trash2, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import type { ChatTurn } from '../utils/portfolioLogic';

const STARTER_PROMPTS = [
  'Why hire Deepesh?',
  'Tell me about CopyForge',
  'Tata Steel internship',
  'Tech stack & DSA',
];

const INITIAL_MESSAGE: ChatTurn = {
  role: 'assistant',
  content: `Hi! I'm Deepesh's Portfolio Assistant. Ask me about his internships at Tata Steel and CodeCarrot, hackathon wins like IBM ThinkFest, projects, tech stack, or how to get in touch.`,
};

export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(timer);
    }
  }, [open, messages, loading]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = async (rawText: string, appendUserTurn = true) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setError(null);
    setLastFailedPrompt(null);

    const nextMessages = appendUserTurn
      ? [...messages, { role: 'user' as const, content: text }]
      : messages;

    if (appendUserTurn) {
      setMessages(nextMessages);
      setInput('');
    }

    setLoading(true);
    try {
      const apiHistory = nextMessages.filter(
        (m, idx) => !(idx === 0 && m.role === 'assistant')
      );
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiHistory }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(data.error || 'Unable to get a response right now. Please try again.');
        setLastFailedPrompt(text);
        return;
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply! }]);
    } catch {
      setError('Network error reaching the assistant server. Please try again.');
      setLastFailedPrompt(text);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input, true);
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    setError(null);
    setLastFailedPrompt(null);
    setInput('');
  };

  const showStarters = messages.length === 1 && !loading;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            id="portfolio-chat-panel"
            role="dialog"
            aria-label="Deepesh Portfolio Assistant"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 flex h-[min(520px,calc(100vh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[12px] border border-[#cbd5e1] bg-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-[#0f172a] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#2563eb] text-white">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold leading-tight">
                    Portfolio Assistant
                  </p>
                  <p className="truncate text-[11px] text-slate-300">
                    Ask about {PROFILE.displayName}&apos;s work
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  data-cursor="button"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat assistant"
                  data-cursor="button"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Conversation area */}
            <div className="flex-1 overflow-y-auto bg-[#f8fafc] px-4 py-4 space-y-3">
              {messages.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-[10px] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                      msg.role === 'user'
                        ? 'bg-[#2563eb] text-white'
                        : 'border border-[#e2e8f0] bg-white text-[#1e293b]'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {showStarters && (
                <div className="pt-1">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                    Suggested questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt, true)}
                        data-cursor="button"
                        className="rounded-[6px] border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-left text-xs font-medium text-[#0f172a] hover:border-[#2563eb] hover:text-[#2563eb] transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex justify-start" aria-live="polite">
                  <div className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#e2e8f0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#475569]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb] animate-pulse" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0d9488] animate-pulse [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb] animate-pulse [animation-delay:240ms]" />
                    <span className="ml-1">Thinking…</span>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2.5 text-xs text-[#991b1b]"
                >
                  <p>{error}</p>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void sendMessage(lastFailedPrompt, false)}
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-[#b91c1c] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#e2e8f0] bg-white p-3"
            >
              <label htmlFor="portfolio-chat-input" className="sr-only">
                Ask a question about Deepesh
              </label>
              <input
                ref={inputRef}
                id="portfolio-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, experience…"
                disabled={loading}
                maxLength={1000}
                className="min-w-0 flex-1 rounded-[8px] border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2 text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || input.trim().length === 0}
                aria-label="Send message"
                data-cursor="button"
                className="btn-studio-primary inline-flex h-9 w-9 shrink-0 items-center justify-center disabled:opacity-45 disabled:pointer-events-none"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating launcher button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="portfolio-chat-panel"
        aria-label={open ? 'Close Portfolio Assistant chat' : 'Open Portfolio Assistant chat'}
        data-cursor="button"
        className="btn-studio-primary inline-flex items-center gap-2.5 px-4 py-3 text-sm font-semibold shadow-[0_14px_30px_-10px_rgba(37,99,235,0.55)]"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{open ? 'Close Chat' : 'Portfolio Chat'}</span>
      </button>
    </div>
  );
}
