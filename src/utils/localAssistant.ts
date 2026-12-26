import {
  ABOUT_HIGHLIGHTS,
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  HERO_METRICS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectItem,
} from '../data/portfolio';

function formatProjectResponse(project: ProjectItem): string {
  const parts = [
    `${project.title} — ${project.subtitle}${project.achievement ? ` (${project.achievement})` : ''}`,
    project.description,
    `Stack: ${project.techStack.join(', ')}`,
    `Key impact: ${project.impact.slice(0, 2).join(' ')}`,
    `GitHub: ${project.githubUrl}${project.liveUrl ? ` | Live: ${project.liveUrl}` : ''}`,
  ];
  return parts.join('\n');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function includesAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => {
    const escaped = escapeRegExp(kw);
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(text);
  });
}

export function answerPortfolioQuestion(rawQuestion: string): string {
  const q = rawQuestion.toLowerCase().trim();
  if (!q) {
    return `Ask me about ${PROFILE.displayName}'s projects, Tata Steel or CodeCarrot internships, technical skills, education, hackathon wins, or contact details.`;
  }

  // Greetings
  if (/^(hi|hello|hey|yo|good\s+(morning|afternoon|evening)|namaste)\b/.test(q) && q.split(/\s+/).length <= 4) {
    return `Hi! I'm ${PROFILE.displayName}'s static Portfolio Assistant. You can ask me things like "Why hire Deepesh?", "Tell me about CopyForge", "Tata Steel internship", "Tech stack & DSA", or "Contact details".`;
  }

  // Match specific projects first
  const projectMatches: Array<{ terms: string[]; id: string }> = [
    { terms: ['copyforge', 'copy forge', 'e-commerce copy', 'ecommerce copy', 'thinkfest winner'], id: 'copyforge' },
    { terms: ['parkiq', 'park iq', 'parking', 'razorpay parking', 'think_fest'], id: 'parkiq' },
    { terms: ['apna video', 'video call', 'webrtc', 'stun', 'p2p video'], id: 'apna-video-call' },
    { terms: ['amiap', 'medicine', 'prescription', 'ocr', 'pharmacy', 'leaflet'], id: 'amiap' },
    { terms: ['quizzy', 'flashcard', 'spaced repetition', 'deepseek', 'code_300'], id: 'quizzy' },
    { terms: ['blog rag', 'rag api', 'faiss', 'vector search'], id: 'blog-rag-api' },
    { terms: ['zerodha', 'stockbroker', 'trading dashboard'], id: 'zerodha-clone' },
    { terms: ['wanderlust', 'travel listings', 'cloudinary', 'ejs'], id: 'wanderlust' },
    { terms: ['dsa practice', '400+', 'leetcode solutions'], id: 'dsa-java' },
  ];

  for (const matcher of projectMatches) {
    if (includesAny(q, matcher.terms)) {
      const found = PROJECTS.find((p) => p.id === matcher.id);
      if (found) return formatProjectResponse(found);
    }
  }

  // Why hire / overview / summary
  if (includesAny(q, ['why hire', 'hire deepesh', 'about deepesh', 'who is', 'introduce', 'summary', 'overview', 'strength', 'strengths'])) {
    const metrics = HERO_METRICS.map((m) => `${m.value} ${m.label}`).join(' · ');
    const highlights = ABOUT_HIGHLIGHTS.slice(0, 3)
      .map((h) => `• ${h.title}: ${h.description}`)
      .join('\n');
    return `${PROFILE.fullName} is a ${PROFILE.designation} (${PROFILE.availability}).\nKey proof points: ${metrics}.\n\n${highlights}`;
  }

  // Experience / Internships
  if (includesAny(q, ['tata steel', 'shopfloor', 'telemetry', 'dotnet', '.net'])) {
    const tata = EXPERIENCE.find((e) => e.id === 'tata-steel');
    if (tata) {
      return `${tata.role} at ${tata.company} (${tata.period}, ${tata.location})\n${tata.contributions.map((c) => `• ${c}`).join('\n')}\nSkills: ${tata.skills.join(', ')}`;
    }
  }

  if (includesAny(q, ['codecarrot', 'code carrot', 'logchimp', 'qa intern', 'quality assurance', 'ci/cd'])) {
    const cc = EXPERIENCE.find((e) => e.id === 'codecarrot');
    if (cc) {
      return `${cc.role} at ${cc.company} (${cc.period}, ${cc.location})\n${cc.contributions.map((c) => `• ${c}`).join('\n')}\nSkills: ${cc.skills.join(', ')}`;
    }
  }

  if (includesAny(q, ['experience', 'internship', 'internships', 'intern', 'work history', 'job', 'jobs', 'company', 'companies'])) {
    return EXPERIENCE.map(
      (e) =>
        `${e.role} — ${e.company} (${e.period}, ${e.location})\nFocus: ${e.focus}\n• ${e.contributions[0]}`
    ).join('\n\n');
  }

  // Education & coursework
  if (includesAny(q, ['education', 'degree', 'college', 'university', 'arka jain', 'bca', 'cgpa', 'gpa', 'rvs', 'school', 'coursework', '12th', '10th', 'class x', 'class xii'])) {
    return EDUCATION.map(
      (edu) =>
        `• ${edu.degree} — ${edu.institution} (${edu.period}, ${edu.score})${
          edu.coursework ? `\n  Coursework: ${edu.coursework.join(', ')}` : ''
        }`
    ).join('\n');
  }

  // Achievements / hackathons / awards
  if (includesAny(q, ['achievement', 'achievements', 'award', 'awards', 'hackathon', 'hackathons', 'winner', 'ibm', 'thinkfest', 'sih', 'sih 2026', 'smart india hackathon', 'internal hackathon', 'hackhorizon', 'code 300', 'certificate', 'certification', 'certifications', 'honor', 'honors'])) {
    return ACHIEVEMENTS.map((a) => `• ${a.title} (${a.tag})\n  ${a.detail}`).join('\n');
  }

  // Tech stack & skills
  if (includesAny(q, ['skill', 'skills', 'tech', 'stack', 'language', 'languages', 'framework', 'frameworks', 'database', 'databases', 'tool', 'tools', 'cloud', 'devops', 'ai', 'ml', 'llm', 'groq', 'llama', 'gemini', 'mern', 'react', 'node', 'java', 'python', 'typescript', 'docker', 'aws', 'redis', 'mongo', 'mongodb', 'postgres', 'postgresql', 'sql', 'dsa', 'leetcode'])) {
    if (q.includes('leetcode') || q.includes('dsa') || q.includes('algorithm')) {
      return `DSA & Competitive Problem Solving:\n• 400+ LeetCode problems solved in Java (250+ Medium, 50+ Hard)\n• Strong focus on Dynamic Programming (55+), Graphs/Trees (80+ BFS/DFS), Monotonic Stacks, and Binary Search.\n• Profile: ${PROFILE.leetcode}`;
    }
    return SKILL_GROUPS.map((g) => `• ${g.category}: ${g.skills.join(', ')}`).join('\n');
  }

  // All projects overview
  if (includesAny(q, ['project', 'projects', 'built', 'portfolio', 'app', 'apps', 'ship', 'github repo', 'work'])) {
    const featured = PROJECTS.filter((p) => p.featured)
      .map((p) => `• ${p.title} (${p.subtitle})${p.achievement ? ` — ${p.achievement}` : ''}`)
      .join('\n');
    const others = PROJECTS.filter((p) => !p.featured).map((p) => p.title).join(', ');
    return `Featured Projects (${PROJECTS.length} total):\n${featured}\n\nMore projects: ${others}.\nAsk about any project by name for its stack, impact, and links!`;
  }

  // Contact, resume, availability, location
  if (includesAny(q, ['contact', 'email', 'mail', 'phone', 'call', 'reach', 'location', 'city', 'where', 'relocate', 'relocation', 'remote', 'hybrid', 'available', 'availability', 'hire', 'resume', 'cv', 'linkedin', 'github'])) {
    return [
      `Contact ${PROFILE.fullName}:`,
      `• Email: ${PROFILE.email}`,
      `• Phone: ${PROFILE.phone}`,
      `• Location: ${PROFILE.location}`,
      `• Availability: ${PROFILE.availability}. ${PROFILE.relocationNote}`,
      `• LinkedIn: ${PROFILE.linkedin}`,
      `• GitHub: ${PROFILE.github}`,
      `• LeetCode: ${PROFILE.leetcode}`,
      `You can also download his resume PDF directly from the Resume button in the top bar or Contact section.`,
    ].join('\n');
  }

  // Polite grounded fallback
  return `I don't have a specific entry for that in ${PROFILE.displayName}'s portfolio. I can answer questions about:\n• Projects (CopyForge, ParkIQ, Apna Video Call, AMIAP, Quizzy, Blog RAG API, etc.)\n• Internships (Tata Steel & CodeCarrot)\n• Technical Skills & 400+ LeetCode Java solutions\n• Education (BCA AI & DL, 9.6/10 CGPA) & Achievements\n• Contact details (${PROFILE.email})`;
}
