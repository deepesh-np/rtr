import { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import {
  buildMailtoUrl,
  formatContactDraft,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/portfolioLogic';

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for restricted iframe contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface SubmittedReceipt {
  id: string;
  mailto: string;
  draft: string;
  name: string;
  emailDelivered: boolean;
  serverMessage: string;
}

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedReceipt | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafe(PROFILE.email);
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    }
  };

  const handleCopyDraft = async () => {
    if (!submitted) return;
    const ok = await copyTextSafe(submitted.draft);
    if (ok) {
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2400);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateContactForm(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const mailto = buildMailtoUrl(values, PROFILE.email);
    const draft = formatContactDraft(values, PROFILE.email);

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        emailDelivered?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: ContactFormErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setSubmitError(data.error || 'Could not submit your message. Please try again.');
        return;
      }

      setSubmitted({
        id: data.id || 'RECORDED',
        mailto,
        draft,
        name: values.name.trim(),
        emailDelivered: Boolean(data.emailDelivered),
        serverMessage:
          data.message ||
          `Your message has been saved. You can also open your email client below to reach ${PROFILE.email} directly.`,
      });
      setValues({ name: '', email: '', subject: '', message: '' });
    } catch {
      setSubmitError(
        `Unable to reach the server right now. You can copy ${PROFILE.email} on the left or try submitting again.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative z-10 border-t border-[#e2e8f0]/80 bg-white/46 py-24 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Executive Deep Slate contact card */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[12px] border border-[#1e293b] bg-[#0f172a] p-7 text-white shadow-[0_22px_48px_-28px_rgba(15,23,42,0.45)] sm:p-9">
              <div>
                <p className="text-sm font-semibold text-[#38bdf8]">Contact</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {PROFILE.contactHeadline}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  {PROFILE.contactMessage}
                </p>

                <div className="mt-8 space-y-4 border-t border-slate-700/70 pt-7 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      data-cursor="link"
                      className="inline-flex items-center gap-3 text-white hover:text-[#38bdf8] transition-colors min-w-0"
                    >
                      <Mail className="h-4 w-4 text-[#38bdf8] shrink-0" aria-hidden="true" />
                      <span className="font-mono text-xs sm:text-sm truncate">{PROFILE.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      data-cursor="button"
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-slate-600 bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white hover:text-[#0f172a] hover:border-white transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#34d399]" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <a
                    href={`tel:${PROFILE.phone}`}
                    data-cursor="link"
                    className="flex items-center gap-3 text-white hover:text-[#38bdf8] transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#38bdf8] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs sm:text-sm tabular-nums">{PROFILE.phone}</span>
                  </a>

                  <div className="flex items-start gap-3 text-slate-300">
                    <MapPin className="mt-0.5 h-4 w-4 text-[#2dd4bf] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-white">{PROFILE.location}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{PROFILE.relocationNote}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2.5 pt-2">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="button"
                  className="inline-flex items-center gap-2 rounded-[8px] border border-slate-600/80 bg-slate-800/60 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition-colors"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="button"
                  className="inline-flex items-center gap-2 rounded-[8px] border border-slate-600/80 bg-slate-800/60 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition-colors"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={PROFILE.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="button"
                  className="inline-flex items-center gap-2 rounded-[8px] border border-slate-600/80 bg-slate-800/60 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition-colors"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>LeetCode</span>
                </a>
                <a
                  href={PROFILE.resumeUrl}
                  download={PROFILE.resumeFileName}
                  data-cursor="button"
                  className="btn-studio-primary inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold"
                >
                  <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                  <span>Resume PDF</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: crisp slate inquiry form */}
          <div className="lg:col-span-7">
            <div className="h-full rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] p-6 shadow-[0_14px_34px_-24px_rgba(15,23,42,0.16)] sm:p-9">
              {submitted ? (
                <div className="space-y-4 py-6" role="status">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#0d9488] text-white">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0f172a]">
                    {submitted.emailDelivered
                      ? `Message sent to ${PROFILE.displayName}`
                      : `Message received — Ref ${submitted.id}`}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#334155]">
                    Thank you, {submitted.name}. {submitted.serverMessage}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={submitted.mailto}
                      data-cursor="button"
                      className="btn-studio-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                    >
                      <span>Open Email Client</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      data-cursor="button"
                      className="btn-studio-secondary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold"
                    >
                      {copiedDraft ? <Check className="h-4 w-4 text-[#0d9488]" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedDraft ? 'Draft Copied' : 'Copy Draft'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitted(null)}
                      data-cursor="button"
                      className="btn-studio-secondary px-5 py-2.5 text-sm font-semibold"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#991b1b]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0f172a]">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, name: e.target.value }));
                          if (errors.name) setErrors((err) => ({ ...err, name: undefined }));
                        }}
                        aria-invalid={Boolean(errors.name)}
                        placeholder="Aarav Sharma"
                        className="mt-2 w-full rounded-[8px] border border-[#cbd5e1] bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none transition-colors"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs font-medium text-[#b91c1c]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0f172a]">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, email: e.target.value }));
                          if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                        }}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="you@company.com"
                        className="mt-2 w-full rounded-[8px] border border-[#cbd5e1] bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none transition-colors"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs font-medium text-[#b91c1c]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#0f172a]">
                      Subject (Optional)
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={values.subject}
                      onChange={(e) => setValues((v) => ({ ...v, subject: e.target.value }))}
                      placeholder="Software Engineer Opportunity"
                      className="mt-2 w-full rounded-[8px] border border-[#cbd5e1] bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#0f172a]">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, message: e.target.value }));
                        if (errors.message) setErrors((err) => ({ ...err, message: undefined }));
                      }}
                      aria-invalid={Boolean(errors.message)}
                      placeholder="Share details about the role, project, or collaboration..."
                      className="mt-2 w-full resize-none rounded-[8px] border border-[#cbd5e1] bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none transition-colors"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs font-medium text-[#b91c1c]" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs font-medium text-[#475569]">
                      Sends straight through the portfolio server with email-app backup.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      data-cursor="button"
                      className="btn-studio-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold disabled:opacity-60 disabled:pointer-events-none"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Sending…' : 'Send Message'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
