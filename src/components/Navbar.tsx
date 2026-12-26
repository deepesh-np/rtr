import { useEffect, useState } from 'react';
import { ArrowDownToLine, Menu, Search, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { computeScrollProgress, getActiveSectionId } from '../utils/portfolioLogic';

const NAV_ITEMS = [
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  onOpenCommand: () => void;
}

export function Navbar({ onOpenCommand }: NavbarProps) {
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateNav = () => {
      setScrolled(window.scrollY > 24);
      setScrollProgress(
        computeScrollProgress(
          window.scrollY,
          document.documentElement.scrollHeight,
          window.innerHeight
        )
      );
      const sectionIds = ['home', ...NAV_ITEMS.map((n) => n.id)];
      const measured = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.offsetTop } : null;
        })
        .filter((x): x is { id: string; top: number } => x !== null);
      setActiveId(getActiveSectionId(window.scrollY, measured, window.innerHeight));
    };

    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
    window.addEventListener('resize', updateNav, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateNav);
      window.removeEventListener('resize', updateNav);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#f8fafc] border-b border-[#e2e8f0]'
          : 'bg-[#f8fafc]/92 border-b border-transparent'
      }`}
    >
      {/* Crisp hairline scroll reading progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] origin-left"
        style={{
          transform: `scaleX(${scrollProgress.toFixed(4)})`,
          background: 'linear-gradient(90deg, #2563eb 0%, #0d9488 100%)',
        }}
      />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#home"
          data-cursor="link"
          className="font-display text-xl font-bold tracking-tight text-[#0f172a] whitespace-nowrap shrink-0 hover:text-[#2563eb] transition-colors"
        >
          {PROFILE.brand}
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                data-cursor="link"
                aria-current={isActive ? 'true' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#2563eb]' : 'text-[#475569] hover:text-[#0f172a]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#2563eb] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick command search + Resume button + mobile drawer toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open quick search command palette"
            data-cursor="button"
            className="hidden lg:inline-flex items-center gap-2 rounded-[8px] border border-[#cbd5e1] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:border-[#94a3b8] hover:text-[#0f172a] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
            <span>Search</span>
            <kbd className="rounded-[4px] border border-[#e2e8f0] bg-[#f8fafc] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#64748b]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Search portfolio"
            data-cursor="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#0f172a] hover:bg-[#f1f5f9] active:scale-[0.97] transition-all lg:hidden"
          >
            <Search className="h-4 w-4 text-[#2563eb]" aria-hidden="true" />
          </button>

          <a
            href={PROFILE.resumeUrl}
            download={PROFILE.resumeFileName}
            data-cursor="button"
            className="btn-studio-secondary hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
            <span>Resume</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#0f172a] md:hidden hover:bg-[#f1f5f9] active:scale-[0.97] transition-all"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[#e2e8f0] bg-white px-6 pb-6 pt-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <a
              href="#home"
              onClick={() => setMobileOpen(false)}
              className={`rounded-[8px] px-3 py-3 text-base font-medium ${
                activeId === 'home' ? 'bg-[#2563eb]/10 text-[#2563eb]' : 'text-[#475569] hover:bg-[#f1f5f9]'
              }`}
            >
              Home
            </a>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-[8px] px-3 py-3 text-base font-medium ${
                  activeId === item.id ? 'bg-[#2563eb]/10 text-[#2563eb]' : 'text-[#475569] hover:bg-[#f1f5f9]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href={PROFILE.resumeUrl}
              download={PROFILE.resumeFileName}
              onClick={() => setMobileOpen(false)}
              className="btn-studio-primary mt-3 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold"
            >
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
