import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownToLine,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Code2,
  Copy,
  FolderGit2,
  Github,
  Linkedin,
  MessageSquare,
  Search,
  User,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectItem,
} from '../data/portfolio';
import { copyTextSafe } from '../utils/clipboard';
import { filterCommandItems, type CommandSearchItem } from '../utils/portfolioLogic';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenChat: () => void;
}

interface ActionItem extends CommandSearchItem {
  icon: typeof Search;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelectProject,
  onOpenChat,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const jumpTo = (hash: string) => {
    onClose();
    const id = hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.hash = hash;
    }
  };

  const triggerDownloadResume = () => {
    onClose();
    const a = document.createElement('a');
    a.href = PROFILE.resumeUrl;
    a.download = PROFILE.resumeFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyEmail = async () => {
    const ok = await copyTextSafe(PROFILE.email);
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => {
        setCopiedEmail(false);
        onClose();
      }, 650);
    }
  };

  const allItems = useMemo<ActionItem[]>(() => {
    const navItems: ActionItem[] = [
      {
        id: 'nav-about',
        label: 'About Deepesh Narayan Prasad',
        description: 'Engineering overview, Tata Steel impact & highlights',
        group: 'Navigate',
        keywords: ['about', 'bio', 'overview', 'deepesh', 'narayan', 'prasad'],
        icon: User,
        action: () => jumpTo('#about'),
      },
      {
        id: 'nav-skills',
        label: 'Technical Skills',
        description: SKILL_GROUPS.map((g) => g.category).join(' · '),
        group: 'Navigate',
        keywords: [
          'skills',
          'stack',
          ...SKILL_GROUPS.flatMap((g) => [g.category, ...g.skills]),
        ],
        icon: Code2,
        action: () => jumpTo('#skills'),
      },
      {
        id: 'nav-projects',
        label: 'Selected Projects',
        description: `Browse all ${PROJECTS.length} shipped projects`,
        group: 'Navigate',
        keywords: ['projects', 'work', 'portfolio', 'filter'],
        icon: FolderGit2,
        action: () => jumpTo('#projects'),
      },
      {
        id: 'nav-experience',
        label: 'Experience & Education',
        description: 'Tata Steel, CodeCarrot, Arka Jain University (BCA AI & DL)',
        group: 'Navigate',
        keywords: ['experience', 'education', 'internship', 'tata steel', 'codecarrot', 'cgpa'],
        icon: Briefcase,
        action: () => jumpTo('#education'),
      },
      {
        id: 'nav-achievements',
        label: 'Honors, Achievements & Certifications',
        description: 'IBM ThinkFest 1st Place, SIH 2026 Internal 1st Place, HackHorizon & more',
        group: 'Navigate',
        keywords: [
          'achievements',
          'awards',
          'hackathons',
          'sih',
          'sih 2026',
          'thinkfest',
          'smart india hackathon',
          ...ACHIEVEMENTS.map((a) => a.title),
        ],
        icon: Award,
        action: () => jumpTo('#achievements'),
      },
      {
        id: 'nav-contact',
        label: 'Contact & Inquiry Form',
        description: `Draft an email to ${PROFILE.email}`,
        group: 'Navigate',
        keywords: ['contact', 'hire', 'email', 'message', 'reach'],
        icon: ArrowRight,
        action: () => jumpTo('#contact'),
      },
    ];

    const quickActions: ActionItem[] = [
      {
        id: 'act-resume',
        label: 'Download Resume PDF',
        description: PROFILE.resumeFileName,
        group: 'Quick Actions',
        keywords: ['resume', 'cv', 'pdf', 'download'],
        icon: ArrowDownToLine,
        action: triggerDownloadResume,
      },
      {
        id: 'act-email',
        label: copiedEmail ? 'Email copied!' : `Copy email: ${PROFILE.email}`,
        description: 'Copies address directly to clipboard',
        group: 'Quick Actions',
        keywords: ['copy', 'email', 'gmail', 'mail', PROFILE.email],
        icon: copiedEmail ? Check : Copy,
        action: () => void handleCopyEmail(),
      },
      {
        id: 'act-chat',
        label: 'Open Portfolio Assistant Chat',
        description: 'Ask questions about projects, internships, SIH 2026 & DSA',
        group: 'Quick Actions',
        keywords: ['chat', 'assistant', 'ask', 'questions', 'bot'],
        icon: MessageSquare,
        action: () => {
          onClose();
          onOpenChat();
        },
      },
      {
        id: 'act-github',
        label: 'Open GitHub Profile',
        description: 'github.com/deepesh-np',
        group: 'Quick Actions',
        keywords: ['github', 'code', 'repo', 'repositories'],
        icon: Github,
        action: () => {
          onClose();
          const a = document.createElement('a');
          a.href = PROFILE.github;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        },
      },
      {
        id: 'act-linkedin',
        label: 'Open LinkedIn Profile',
        description: 'linkedin.com/in/deepesh-np',
        group: 'Quick Actions',
        keywords: ['linkedin', 'network', 'profile', 'connect'],
        icon: Linkedin,
        action: () => {
          onClose();
          const a = document.createElement('a');
          a.href = PROFILE.linkedin;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        },
      },
    ];

    const projectItems: ActionItem[] = PROJECTS.map((project) => ({
      id: `proj-${project.id}`,
      label: project.title,
      description: project.achievement ?? project.subtitle,
      group: 'Projects',
      keywords: [
        project.title,
        project.subtitle,
        project.description,
        project.achievement ?? '',
        ...project.techStack,
        ...project.categories,
      ],
      icon: FolderGit2,
      action: () => {
        onClose();
        onSelectProject(project);
      },
    }));

    return [...navItems, ...quickActions, ...projectItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiedEmail]);

  const filtered = useMemo(() => filterCommandItems(allItems, query), [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-cmd-idx="${selectedIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const groups = useMemo(() => {
    const order = ['Navigate', 'Quick Actions', 'Projects'];
    return order
      .map((groupName) => ({
        name: groupName,
        items: filtered
          .map((item, globalIndex) => ({ item, globalIndex }))
          .filter((entry) => entry.item.group === groupName),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command palette"
          data-testid="command-palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0f172a]/55"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-[12px] border border-[#cbd5e1] bg-white shadow-[0_28px_70px_-20px_rgba(15,23,42,0.45)]"
          >
            {/* Search bar */}
            <div className="flex items-center gap-3 border-b border-[#e2e8f0] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#2563eb]" aria-hidden="true" />
              <label htmlFor="command-palette-input" className="sr-only">
                Search sections, projects, skills, or actions
              </label>
              <input
                ref={inputRef}
                id="command-palette-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, skills, SIH 2026, resume…"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search palette"
                data-cursor="button"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[#e2e8f0] text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a] transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[min(380px,56vh)] overflow-y-auto p-2">
              {groups.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-[#64748b]">
                  No matching sections or projects for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                groups.map((group) => (
                  <div key={group.name} className="mb-2 last:mb-0">
                    <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                      {group.name}
                    </p>
                    <div className="space-y-0.5">
                      {group.items.map(({ item, globalIndex }) => {
                        const Icon = item.icon;
                        const isSelected = globalIndex === selectedIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            data-cmd-idx={globalIndex}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            onClick={item.action}
                            data-cursor="button"
                            className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors ${
                              isSelected
                                ? 'bg-[#eff6ff] text-[#0f172a]'
                                : 'text-[#334155] hover:bg-[#f8fafc]'
                            }`}
                          >
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border ${
                                isSelected
                                  ? 'border-[#bfdbfe] bg-white text-[#2563eb]'
                                  : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">{item.label}</p>
                              <p className="truncate text-xs text-[#64748b]">{item.description}</p>
                            </div>
                            <ArrowRight
                              className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                                isSelected ? 'text-[#2563eb] opacity-100' : 'opacity-0'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="hidden items-center justify-between border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-2 text-[11px] font-medium text-[#64748b] sm:flex">
              <span>Use ↑ ↓ to navigate · Enter to open · Esc to close</span>
              <span className="font-mono text-[#475569]">⌘K / Ctrl+K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
