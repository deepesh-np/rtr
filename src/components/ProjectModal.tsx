import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ProjectPreview } from './ProjectPreview';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0f172a]/72 p-4 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="studio-panel relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[12px] p-6 sm:p-9"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              data-cursor="button"
              className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-[#f8fafc] text-[#0f172a] hover:bg-[#0f172a] hover:text-white hover:border-[#0f172a] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-12">
              <p className="text-xs font-semibold text-[#0d9488]">
                {project.categories.join(' · ')}
              </p>
              <h2
                id="project-modal-title"
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl"
              >
                {project.title}
              </h2>
              <p className="mt-1 text-sm font-medium text-[#475569]">{project.subtitle}</p>
              {project.achievement && (
                <p className="mt-3 text-sm font-semibold text-[#2563eb]">{project.achievement}</p>
              )}
            </div>

            <div className="mt-6">
              <ProjectPreview type={project.previewType} accent={project.accent} />
            </div>

            <div className="mt-7 space-y-6">
              <div>
                <h3 className="font-display text-base font-bold text-[#0f172a]">Overview</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#334155]">{project.description}</p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#0f172a]">Engineering Impact</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                  {project.impact.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0d9488]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#e2e8f0] pt-5">
                <h3 className="font-display text-base font-bold text-[#0f172a]">Technology Stack</h3>
                <p className="mt-2 font-mono text-xs leading-relaxed text-[#475569]">
                  {project.techStack.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[#e2e8f0] pt-6">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="button"
                  className="btn-studio-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>View on GitHub</span>
                </a>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="button"
                    className="btn-studio-teal inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                  >
                    <span>Open Live Project</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {project.linkedinUrl && (
                  <a
                    href={project.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="button"
                    className="btn-studio-secondary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    <span>Project Post</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
