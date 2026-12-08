export interface ProfileOverrides {
  githubUsername: string;
  linkedinHandle: string;
  email: string;
}

export interface OutlineItem {
  id: string;
  label: string;
}

export interface DocumentStats {
  lines: number;
  characters: number;
  sections: number;
  externalEmbeds: number;
}

export const DEFAULT_OVERRIDES: ProfileOverrides = {
  githubUsername: 'koshtI-JI',
  linkedinHandle: 'your-linkedin-username',
  email: 'your-email@example.com',
};

/**
 * Strips characters that could break Markdown links or HTML attributes.
 */
export function sanitizeHandle(value: string, fallback: string): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9._-]/g, '');
  return cleaned.length > 0 ? cleaned : fallback;
}

export function sanitizeEmail(value: string, fallback: string): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9._%+-@]/g, '');
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) ? cleaned : fallback;
}

/**
 * Applies user-customized LinkedIn handle, email, and GitHub username to the
 * raw README.md template without mutating the source file.
 */
export function applyReadmeOverrides(rawReadme: string, overrides: ProfileOverrides): string {
  const username = sanitizeHandle(overrides.githubUsername, DEFAULT_OVERRIDES.githubUsername);
  const linkedin = sanitizeHandle(overrides.linkedinHandle, DEFAULT_OVERRIDES.linkedinHandle);
  const email = sanitizeEmail(overrides.email, DEFAULT_OVERRIDES.email);

  let updated = rawReadme;
  updated = updated.replaceAll('https://linkedin.com/in/your-linkedin-username', `https://linkedin.com/in/${linkedin}`);
  updated = updated.replaceAll('mailto:your-email@example.com', `mailto:${email}`);

  if (username !== DEFAULT_OVERRIDES.githubUsername) {
    updated = updated.replaceAll(DEFAULT_OVERRIDES.githubUsername, username);
  }

  return updated;
}

/**
 * Applies the GitHub username to GitHub Actions workflow YAML files.
 */
export function applyWorkflowOverrides(rawWorkflow: string, githubUsername: string): string {
  const username = sanitizeHandle(githubUsername, DEFAULT_OVERRIDES.githubUsername);
  if (username === DEFAULT_OVERRIDES.githubUsername) {
    return rawWorkflow;
  }
  return rawWorkflow
    .replaceAll(`github_user_name: ${DEFAULT_OVERRIDES.githubUsername}`, `github_user_name: ${username}`)
    .replaceAll(`USERNAME: ${DEFAULT_OVERRIDES.githubUsername}`, `USERNAME: ${username}`);
}

/**
 * Extracts level-3 headings (### ...) from Markdown for sidebar outline jump links.
 */
export function extractOutline(markdown: string): OutlineItem[] {
  const items: OutlineItem[] = [];
  const lines = markdown.split('\n');
  for (const line of lines) {
    const match = line.match(/^###\s+(.+)$/);
    if (match) {
      const cleanLabel = match[1].replace(/`/g, '').replace(/&amp;/g, '&').trim();
      const id = cleanLabel
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      items.push({ id, label: cleanLabel });
    }
  }
  return items;
}

/**
 * Computes deterministic line, character, section, and embed counts.
 */
export function computeDocumentStats(markdown: string): DocumentStats {
  const lines = markdown.trim().length === 0 ? 0 : markdown.split('\n').length;
  const characters = markdown.length;
  const sections = extractOutline(markdown).length;
  const embedMatches = markdown.match(/<img\s+/g);
  return {
    lines,
    characters,
    sections,
    externalEmbeds: embedMatches ? embedMatches.length : 0,
  };
}
