import {
  ABOUT_HIGHLIGHTS,
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  HERO_METRICS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from './portfolio';

export function buildPortfolioSystemInstruction(): string {
  const skillsBlock = SKILL_GROUPS.map(
    (g) => `- ${g.category}: ${g.skills.join(', ')}`
  ).join('\n');

  const experienceBlock = EXPERIENCE.map(
    (e) =>
      `- ${e.role} at ${e.company} (${e.period}, ${e.location})\n  Focus: ${e.focus}\n  Contributions: ${e.contributions.join(' ')}\n  Skills: ${e.skills.join(', ')}`
  ).join('\n');

  const educationBlock = EDUCATION.map(
    (edu) =>
      `- ${edu.degree}, ${edu.institution} (${edu.period}) — ${edu.score}${
        edu.coursework ? `\n  Coursework: ${edu.coursework.join(', ')}` : ''
      }`
  ).join('\n');

  const projectsBlock = PROJECTS.map(
    (p) =>
      `- ${p.title} (${p.subtitle})${p.achievement ? ` [${p.achievement}]` : ''}\n  Stack: ${p.techStack.join(', ')}\n  Summary: ${p.description}\n  Impact: ${p.impact.join(' ')}\n  GitHub: ${p.githubUrl}${p.liveUrl ? ` | Live: ${p.liveUrl}` : ''}`
  ).join('\n');

  const achievementsBlock = ACHIEVEMENTS.map(
    (a) => `- ${a.title} (${a.tag}): ${a.detail}`
  ).join('\n');

  const metricsBlock = HERO_METRICS.map(
    (m) => `- ${m.value} — ${m.label} (${m.detail})`
  ).join('\n');

  const highlightsBlock = ABOUT_HIGHLIGHTS.map(
    (h) => `- ${h.title}: ${h.description}`
  ).join('\n');

  return `You are the Portfolio Assistant for ${PROFILE.fullName} (${PROFILE.displayName}, ${PROFILE.brand}), answering questions from recruiters, hiring managers, and collaborators.

Rules:
- Answer ONLY using the verified portfolio facts below. Never invent companies, dates, metrics, or links.
- Be crisp, clear, confident, and recruiter-friendly. Keep most answers to 2-5 short sentences or compact bullet points.
- If a question asks something outside the provided data (e.g., salary expectations, private address, unrelated trivia), say you don't have that detail in Deepesh's portfolio and suggest contacting him at ${PROFILE.email}.
- Use plain clean text (no heavy markdown clutter, keep URLs readable).

IDENTITY & CONTACT
- Name: ${PROFILE.fullName} (${PROFILE.displayName})
- Role: ${PROFILE.designation}
- Availability: ${PROFILE.availability}
- Location: ${PROFILE.location}. ${PROFILE.relocationNote}
- Email: ${PROFILE.email}
- Phone: ${PROFILE.phone}
- GitHub: ${PROFILE.github}
- LinkedIn: ${PROFILE.linkedin}
- LeetCode: ${PROFILE.leetcode}

ABOUT SUMMARY
${PROFILE.aboutOverview}
${PROFILE.resumeSummaryNote}

KEY METRICS
${metricsBlock}

HIGHLIGHTS
${highlightsBlock}

TECHNICAL SKILLS
${skillsBlock}

EXPERIENCE
${experienceBlock}

EDUCATION
${educationBlock}

PROJECTS
${projectsBlock}

HONORS, ACHIEVEMENTS & CERTIFICATIONS
${achievementsBlock}`;
}
