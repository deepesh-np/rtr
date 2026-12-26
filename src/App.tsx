import { useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  BrainCircuit,
  Briefcase,
  Check,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Database,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Terminal,
  Trophy,
} from 'lucide-react';
import {
  ABOUT_HIGHLIGHTS,
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  HERO_METRICS,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectCategory,
  type ProjectItem,
  type SkillGroup,
} from './data/portfolio';
import { copyTextSafe } from './utils/clipboard';
import { filterProjects } from './utils/portfolioLogic';
import { ChatAssistant } from './components/ChatAssistant';
import { CommandPalette } from './components/CommandPalette';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { CyberScene } from './components/CyberScene';
import { Navbar } from './components/Navbar';
import { PortraitReveal } from './components/PortraitReveal';
import { ProjectCard } from './components/ProjectCard';
import { ProjectModal } from './components/ProjectModal';

const SKILL_ICON_MAP: Record<SkillGroup['id'], typeof Code2> = {
  languages: Terminal,
  web: Layers,
  databases: Database,
  ai: BrainCircuit,
  devops: Cloud,
  cs: Cpu,
};

const MARQUEE_ITEMS = [
  'IBM ThinkFest 2026 Winner',
  'SIH 2026 Internal 1st Place',
  'Tata Steel Intern',
  '400+ LeetCode Java',
  'React & Next.js',
  'Node.js & WebRTC',
  'Groq & LLaMA Routing',
  'HackHorizon 3rd Place',
  'Code 300 3rd Place',
  'MongoDB & Redis',
  'Distributed Systems',
];

const HIGHLIGHT_ACCENTS = [
  'text-[#2563eb]',
  'text-[#0d9488]',
  'text-[#1e3a8a]',
  'text-[#334155]',
];

const REVEAL_VIEWPORT = { once: true, amount: 'some' as const };

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [aboutImgFailed, setAboutImgFailed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [heroEmailCopied, setHeroEmailCopied] = useState(false);

  const visibleProjects = useMemo(
    () => filterProjects(PROJECTS, selectedCategory),
    [selectedCategory]
  );

  const topWins = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.id === 'ibm-thinkfest-win' || a.id === 'sih-2026-internal'),
    []
  );
  const otherAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.id !== 'ibm-thinkfest-win' && a.id !== 'sih-2026-internal'),
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleHeroCopyEmail = async () => {
    const ok = await copyTextSafe(PROFILE.email);
    if (ok) {
      setHeroEmailCopied(true);
      window.setTimeout(() => setHeroEmailCopied(false), 2200);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#f8fafc] text-[#0f172a]">
        {/* Persistent slate, royal-blue & teal kinetic Three.js sculpture */}
        <CyberScene />

        {/* Desktop-only custom cursor */}
        <CustomCursor />

        {/* Clean 3-zone top navigation bar with scroll progress & Cmd+K search */}
        <Navbar onOpenCommand={() => setCommandOpen(true)} />

        <main className="relative z-10">
          {/* 1. HERO SECTION */}
          <section
            id="home"
            className="relative flex min-h-screen flex-col justify-center pt-20 pb-14 lg:pt-28 lg:pb-16"
          >
            <div className="mx-auto w-full max-w-6xl px-6 lg:px-8">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
                {/* Left Column */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6"
                >
                  <p className="text-sm font-semibold text-[#0d9488]">{PROFILE.availability}</p>

                  <h1 className="mt-4 font-display text-[2.45rem] leading-[1.06] font-extrabold tracking-tight text-[#0f172a] sm:text-5xl lg:text-[3.55rem] lg:leading-[1.04]">
                    {PROFILE.fullName}
                  </h1>

                  <p className="mt-3 font-display text-xl font-bold text-[#2563eb] sm:text-2xl">
                    {PROFILE.designation}
                  </p>

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#334155] sm:text-[1.05rem]">
                    {PROFILE.heroHeadline} {PROFILE.heroSummary}
                  </p>

                  <p className="mt-5 font-mono text-xs font-medium tracking-wide text-[#475569]">
                    {PROFILE.heroTags.join(' · ')}
                  </p>

                  {/* Refined product-grade buttons */}
                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#projects"
                      data-cursor="button"
                      className="btn-studio-primary group inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
                    >
                      <span>View My Work</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>

                    <a
                      href="#contact"
                      data-cursor="button"
                      className="btn-studio-secondary inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
                    >
                      <span>Contact Me</span>
                    </a>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-medium text-[#475569]">
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      aria-label="GitHub profile"
                      className="inline-flex items-center gap-2 hover:text-[#0f172a] transition-colors"
                    >
                      <Github className="h-4 w-4" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      aria-label="LinkedIn profile"
                      className="inline-flex items-center gap-2 hover:text-[#2563eb] transition-colors"
                    >
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={PROFILE.leetcode}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      aria-label="LeetCode profile"
                      className="inline-flex items-center gap-2 hover:text-[#0d9488] transition-colors"
                    >
                      <Code2 className="h-4 w-4" aria-hidden="true" />
                      <span>LeetCode</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleHeroCopyEmail}
                      data-cursor="button"
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#cbd5e1] bg-white px-2.5 py-1 text-xs font-semibold text-[#0f172a] hover:border-[#2563eb] hover:text-[#2563eb] active:scale-[0.97] transition-all"
                    >
                      {heroEmailCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#0d9488]" aria-hidden="true" />
                          <span className="text-[#0f766e]">Email copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy email</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>

                {/* Right Column: Dual-Identity Portrait Spotlight */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.97, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6"
                >
                  <PortraitReveal />
                </motion.div>
              </div>

              {/* Executive Deep Slate metrics band below hero split */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-16 grid grid-cols-2 gap-6 rounded-[12px] border border-[#1e293b] bg-[#0f172a] px-6 py-7 text-white shadow-[0_22px_48px_-28px_rgba(15,23,42,0.45)] sm:px-9 md:grid-cols-4"
              >
                {HERO_METRICS.map((metric, idx) => (
                  <div key={metric.label} className="space-y-1">
                    <p
                      className={`font-display text-3xl font-bold tabular-nums sm:text-[2.15rem] ${
                        idx === 0
                          ? 'text-white'
                          : idx === 1
                            ? 'text-[#38bdf8]'
                            : idx === 2
                              ? 'text-[#34d399]'
                              : 'text-white'
                      }`}
                    >
                      {metric.value}
                    </p>
                    <p className="text-sm font-semibold text-slate-100">{metric.label}</p>
                    <p className="text-xs text-slate-400">{metric.detail}</p>
                  </div>
                ))}
              </motion.div>
            </div>
          </section>

          {/* Clean Slate Kinetic Marquee Divider */}
          <div
            className="marquee-container relative overflow-hidden border-y border-[#e2e8f0] bg-white py-3.5 text-[#0f172a]"
            aria-hidden="true"
          >
            <div className="marquee-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
                  {MARQUEE_ITEMS.map((item, idx) => (
                    <span
                      key={`${dup}-${item}`}
                      className="flex items-center gap-8 whitespace-nowrap font-display text-sm font-semibold tracking-wide text-[#1e293b]"
                    >
                      <span>{item}</span>
                      <span
                        className={
                          idx % 2 === 0 ? 'text-[#2563eb]' : 'text-[#0d9488]'
                        }
                      >
                        /
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* 2. ABOUT SECTION */}
          <section id="about" className="py-24 lg:py-28">
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
              <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 0.48 }}
                  className="lg:col-span-5"
                >
                  <p className="text-sm font-semibold text-[#2563eb]">About Me</p>
                  <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
                    Engineering reliable systems behind expressive interfaces.
                  </h2>
                  <p className="mt-5 text-base leading-relaxed text-[#334155]">
                    {PROFILE.aboutOverview}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#475569]">
                    {PROFILE.resumeSummaryNote}
                  </p>

                  <div className="relative mt-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2.5 -right-2.5 top-2.5 left-2.5 -z-10 rounded-[12px] border border-[#cbd5e1] bg-[#e2e8f0]/80"
                    />
                    <div className="overflow-hidden rounded-[12px] border border-[#cbd5e1] bg-[#1e293b]">
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        {!aboutImgFailed ? (
                          <img
                            src={PROFILE.primaryPortrait}
                            alt="Deepesh Narayan Prasad professional 3D illustration"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() => setAboutImgFailed(true)}
                            className="h-full w-full object-cover object-[50%_20%]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#0f172a]">
                            <span className="font-display text-lg font-bold text-white">{PROFILE.fullName}</span>
                          </div>
                        )}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                          style={{
                            background: 'linear-gradient(to top, rgba(15,23,42,0.88), transparent)',
                          }}
                        />
                        <div className="absolute inset-x-0 bottom-0 px-5 pb-4">
                          <p className="font-display text-sm font-bold text-white">
                            {PROFILE.fullName}
                          </p>
                          <p className="text-xs text-slate-200/90">
                            {PROFILE.location}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7 lg:pt-10">
                  {ABOUT_HIGHLIGHTS.map((item, idx) => (
                    <motion.article
                      key={item.index}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{ duration: 0.42, delay: idx * 0.05 }}
                      className="studio-card rounded-[12px] p-6 hover:-translate-y-0.5"
                    >
                      <span
                        className={`font-display text-2xl font-bold tabular-nums ${
                          HIGHLIGHT_ACCENTS[idx % HIGHLIGHT_ACCENTS.length]
                        }`}
                      >
                        {item.index}.
                      </span>
                      <h3 className="mt-3 font-display text-lg font-bold text-[#0f172a]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
                        {item.description}
                      </p>
                    </motion.article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. SKILLS SECTION */}
          <section id="skills" className="border-t border-[#e2e8f0]/80 bg-white/46 py-24 lg:py-28">
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{ duration: 0.48 }}
                className="max-w-2xl"
              >
                <p className="text-sm font-semibold text-[#2563eb]">Technical Skills</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
                  Built across full-stack engineering, AI systems, and core CS.
                </h2>
                <p className="mt-4 text-base text-[#334155]">
                  Production tools and computer science foundations drawn directly from my engineering projects, internships, and resume.
                </p>
              </motion.div>

              <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {SKILL_GROUPS.map((group, idx) => {
                  const Icon = SKILL_ICON_MAP[group.id];
                  const iconStyle =
                    group.accent === 'purple'
                      ? 'text-[#0f172a] bg-[#f1f5f9] border-[#cbd5e1]'
                      : group.accent === 'blue'
                        ? 'text-[#0f766e] bg-[#f0fdfa] border-[#99f6e4]'
                        : 'text-[#1d4ed8] bg-[#eff6ff] border-[#bfdbfe]';

                  return (
                    <motion.article
                      key={group.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{ duration: 0.42, delay: idx * 0.04 }}
                      className="studio-card flex flex-col rounded-[12px] p-6 hover:-translate-y-0.5"
                    >
                      <div className={`inline-flex h-11 w-11 items-center justify-center rounded-[10px] border ${iconStyle}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 font-display text-xl font-bold text-[#0f172a]">
                        {group.category}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                        {group.summary}
                      </p>
                      <div className="mt-5 flex-1 border-t border-[#e2e8f0] pt-4">
                        <p className="font-mono text-xs leading-7 text-[#1e293b]">
                          {group.skills.join(' · ')}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. PROJECTS SECTION */}
          <section id="projects" className="border-t border-[#e2e8f0] py-24 lg:py-28">
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 0.48 }}
                  className="max-w-2xl"
                >
                  <p className="text-sm font-semibold text-[#2563eb]">Selected Projects</p>
                  <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
                    Real systems shipped across hackathons, internships, and research.
                  </h2>
                </motion.div>

                <p className="font-mono text-xs font-medium tabular-nums text-[#475569]">
                  Showing {visibleProjects.length} of {PROJECTS.length} projects
                </p>
              </div>

              {/* Clean segmented filter bar with Framer Motion layoutId */}
              <div
                className="mt-8 inline-flex max-w-full flex-wrap items-center gap-1 rounded-[8px] border border-[#e2e8f0] bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                role="tablist"
                aria-label="Filter projects by category"
              >
                {PROJECT_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      data-cursor="button"
                      className={`relative whitespace-nowrap shrink-0 rounded-[6px] px-4 py-2 text-xs font-semibold transition-colors ${
                        isActive ? 'text-white' : 'text-[#475569] hover:text-[#0f172a]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="projectFilterActiveBg"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-[6px] bg-[#2563eb]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visibleProjects.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={REVEAL_VIEWPORT}
                    transition={{ duration: 0.38, delay: Math.min(idx * 0.04, 0.2) }}
                  >
                    <ProjectCard project={project} onSelect={setActiveProject} />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. EXPERIENCE, EDUCATION & ACHIEVEMENTS — Light Cool Slate Chapter */}
          <section
            id="education"
            className="relative border-t border-[#e2e8f0]/80 bg-[#eef2f6]/48 py-24 text-[#0f172a] lg:py-28"
          >
            <div className="mx-auto max-w-6xl px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{ duration: 0.48 }}
                className="max-w-2xl"
              >
                <p className="text-sm font-semibold text-[#2563eb]">Experience &amp; Education</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl">
                  Academic rigor paired with production engineering.
                </h2>
              </motion.div>

              <div className="mt-12 grid gap-10 lg:grid-cols-2">
                {/* Experience Timeline */}
                <div>
                  <div className="flex items-center gap-2.5 text-[#0f172a]">
                    <Briefcase className="h-5 w-5 text-[#2563eb]" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold">Experience</h3>
                  </div>

                  <div className="relative mt-6 space-y-6 pl-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[#cbd5e1]">
                    {EXPERIENCE.map((item) => (
                      <article key={item.id} className="studio-card relative rounded-[12px] p-6">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] top-7 h-3 w-3 rounded-full border-2 border-[#f1f5f9] bg-[#2563eb]"
                        />
                        <p className="font-mono text-xs font-semibold tabular-nums text-[#2563eb]">
                          {item.period} · {item.focus}
                        </p>
                        <h4 className="mt-2 font-display text-xl font-bold text-[#0f172a]">
                          {item.role} — {item.company}
                        </h4>
                        <p className="mt-0.5 text-xs text-[#64748b]">{item.location}</p>

                        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#334155]">
                          {item.contributions.map((bullet) => (
                            <li key={bullet} className="flex gap-2.5">
                              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563eb]" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-3">
                          <p className="font-mono text-[11px] text-[#475569]">
                            {item.skills.join(' · ')}
                          </p>
                          {item.linkedinUrl && (
                            <a
                              href={item.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="link"
                              className="inline-flex items-center gap-1 border-b border-[#2563eb]/40 pb-0.5 text-xs font-semibold text-[#2563eb] hover:border-[#2563eb] hover:text-[#1d4ed8] transition-colors whitespace-nowrap"
                            >
                              <span>Internship post</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Education Timeline */}
                <div>
                  <div className="flex items-center gap-2.5 text-[#0f172a]">
                    <GraduationCap className="h-5 w-5 text-[#0d9488]" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold">Education</h3>
                  </div>

                  <div className="relative mt-6 space-y-6 pl-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[#cbd5e1]">
                    {EDUCATION.map((edu) => (
                      <article key={edu.id} className="studio-card relative rounded-[12px] p-6">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] top-7 h-3 w-3 rounded-full border-2 border-[#f1f5f9] bg-[#0d9488]"
                        />
                        <p className="font-mono text-xs font-semibold tabular-nums text-[#0f766e]">
                          {edu.period} · {edu.score}
                        </p>
                        <h4 className="mt-2 font-display text-xl font-bold text-[#0f172a]">
                          {edu.degree}
                        </h4>
                        <p className="mt-1 text-sm text-[#475569]">
                          {edu.institution} · {edu.location}
                        </p>

                        {edu.coursework && (
                          <div className="mt-4 border-t border-[#e2e8f0] pt-3.5">
                            <p className="text-xs font-semibold text-[#334155]">Core Coursework</p>
                            <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#475569]">
                              {edu.coursework.join(' · ')}
                            </p>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </div>

              {/* Honors, Achievements & Certifications */}
              <div id="achievements" className="mt-16 scroll-mt-24">
                <div className="flex items-center gap-2.5 text-[#0f172a]">
                  <Award className="h-5 w-5 text-[#0d9488]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-bold">
                    Honors, Achievements &amp; Certifications
                  </h3>
                </div>

                {/* Top 2 First-Place Wins */}
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {topWins.map((ach, idx) => (
                    <article
                      key={ach.id}
                      className="studio-card relative flex flex-col justify-between overflow-hidden rounded-[12px] p-6 pt-7 hover:-translate-y-0.5"
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] ${
                          idx === 0 ? 'bg-[#2563eb]' : 'bg-[#0d9488]'
                        }`}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] ${
                              idx === 0
                                ? 'bg-[#eff6ff] text-[#2563eb]'
                                : 'bg-[#f0fdfa] text-[#0d9488]'
                            }`}
                          >
                            <Trophy className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <p
                            className={`text-xs font-semibold ${
                              idx === 0 ? 'text-[#2563eb]' : 'text-[#0f766e]'
                            }`}
                          >
                            {ach.tag}
                          </p>
                        </div>
                        <h4 className="mt-3 font-display text-xl font-bold text-[#0f172a]">
                          {ach.title}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-[#475569]">{ach.detail}</p>
                      </div>
                      {ach.url && (
                        <a
                          href={ach.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="link"
                          className="mt-4 inline-flex w-fit items-center gap-1 border-b border-[#cbd5e1] pb-0.5 text-xs font-semibold text-[#0f172a] hover:border-[#2563eb] hover:text-[#2563eb] transition-colors"
                        >
                          <span>{ach.urlLabel ?? 'View link'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </article>
                  ))}
                </div>

                {/* Balanced grid for remaining honors, certs & milestones */}
                <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {otherAchievements.map((ach, idx) => {
                    const isWideMilestone = ach.id === 'leetcode-400';
                    return (
                      <article
                        key={ach.id}
                        className={`studio-card flex flex-col justify-between rounded-[12px] p-6 hover:-translate-y-0.5 ${
                          isWideMilestone ? 'md:col-span-2 lg:col-span-2' : ''
                        }`}
                      >
                        <div>
                          <p
                            className={`text-xs font-semibold ${
                              idx % 2 === 0 ? 'text-[#2563eb]' : 'text-[#0f766e]'
                            }`}
                          >
                            {ach.tag}
                          </p>
                          <h4 className="mt-2 font-display text-lg font-bold text-[#0f172a]">
                            {ach.title}
                          </h4>
                          <p className="mt-2 text-sm leading-relaxed text-[#475569]">{ach.detail}</p>
                        </div>
                        {ach.url && (
                          <a
                            href={ach.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="link"
                            className="mt-4 inline-flex w-fit items-center gap-1 border-b border-[#cbd5e1] pb-0.5 text-xs font-semibold text-[#0f172a] hover:border-[#2563eb] hover:text-[#2563eb] transition-colors"
                          >
                            <span>{ach.urlLabel ?? 'View link'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 6. CONTACT SECTION */}
          <ContactSection />
        </main>

        {/* Crisp slate footer */}
        <footer className="relative z-10 border-t border-[#e2e8f0] bg-white/88 py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs font-medium text-[#475569] sm:flex-row lg:px-8">
            <p>© {new Date().getFullYear()} {PROFILE.fullName} · {PROFILE.brand}</p>
            <div className="flex items-center gap-6">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="hover:text-[#0f172a] transition-colors"
              >
                GitHub
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="hover:text-[#2563eb] transition-colors"
              >
                LinkedIn
              </a>
              <a
                href={PROFILE.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="hover:text-[#0d9488] transition-colors"
              >
                LeetCode
              </a>
              <a
                href="#home"
                data-cursor="link"
                aria-label="Back to top"
                className="inline-flex items-center gap-1 text-[#2563eb] hover:text-[#0f172a] transition-colors"
              >
                <span>Top</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </footer>

        <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          onSelectProject={setActiveProject}
          onOpenChat={() => setChatOpen(true)}
        />
        <ChatAssistant open={chatOpen} onOpenChange={setChatOpen} />
      </div>
    </MotionConfig>
  );
}
