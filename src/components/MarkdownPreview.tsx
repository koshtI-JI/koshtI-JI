import { useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface MarkdownPreviewProps {
  markdown: string;
  previewTheme: 'dark' | 'light';
  githubUsername: string;
}

function slugifyHeading(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/`/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function buildSnakePreviewSvg(isDark: boolean): string {
  const bg = isDark ? '#0D1117' : '#FFFFFF';
  const border = isDark ? '#21262D' : '#D0D7DE';
  const cellEmpty = isDark ? '#161B22' : '#EBEDF0';
  const cell1 = isDark ? '#0E4429' : '#9BE9A8';
  const cell2 = isDark ? '#006D32' : '#40C463';
  const cell3 = isDark ? '#26A641' : '#30A14E';
  const snake = '#38BDF8';
  const snakeTail = '#0284C7';
  const caption = isDark ? '#8B949E' : '#656D76';

  const cols = 42;
  const rows = 7;
  const rects: string[] = [];

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = 18 + c * 16;
      const y = 18 + r * 16;
      const hash = (c * 17 + r * 31) % 11;
      let fill = cellEmpty;
      if (r === 3 && c >= 14 && c <= 21) {
        fill = c === 21 ? snake : snakeTail;
      } else if (hash === 0 || hash === 4) {
        fill = cell1;
      } else if (hash === 2) {
        fill = cell2;
      } else if (hash === 7 && c > 21) {
        fill = cell3;
      }
      rects.push(`<rect x="${x}" y="${y}" width="12" height="12" rx="2.5" fill="${fill}" />`);
    }
  }

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 708 158" width="708" height="158">
      <rect x="0.5" y="0.5" width="707" height="157" rx="8" fill="${bg}" stroke="${border}" />
      ${rects.join('')}
      <text x="354" y="146" text-anchor="middle" fill="${caption}" font-family="ui-monospace, monospace" font-size="11">Preview placeholder — run .github/workflows/snake.yml once on GitHub to populate the output branch</text>
    </svg>`,
  )}`;
}

function buildAnalyticsFallbackSvg(
  kind: 'stats' | 'langs' | 'activity' | 'generic',
  isDark: boolean,
  username: string,
  altText: string,
): string {
  const bg = isDark ? '#0D1117' : '#FFFFFF';
  const card = isDark ? '#161B22' : '#F6F8FA';
  const border = isDark ? '#21262D' : '#D0D7DE';
  const accent = '#38BDF8';
  const text = isDark ? '#E6EDF3' : '#1F2328';
  const muted = isDark ? '#8B949E' : '#656D76';

  if (kind === 'activity') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 220" width="820" height="220">
      <rect x="0.5" y="0.5" width="819" height="219" rx="8" fill="${bg}" stroke="${border}" />
      <text x="28" y="36" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="16">Contribution Activity — ${username}</text>
      <text x="792" y="36" text-anchor="end" fill="${muted}" font-family="ui-monospace, monospace" font-size="11">Preview fallback (external endpoint rate-limited)</text>
      <path d="M 32 168 L 95 142 L 160 156 L 230 108 L 300 124 L 375 82 L 450 112 L 525 74 L 605 98 L 690 66 L 788 88 L 788 184 L 32 184 Z" fill="rgba(2,132,199,0.22)" />
      <polyline points="32,168 95,142 160,156 230,108 300,124 375,82 450,112 525,74 605,98 690,66 788,88" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linejoin="round" />
      <line x1="32" y1="184" x2="788" y2="184" stroke="${border}" stroke-width="1" />
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  if (kind === 'langs') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 175" width="340" height="175">
      <rect x="0.5" y="0.5" width="339" height="174" rx="8" fill="${bg}" stroke="${border}" />
      <text x="20" y="32" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="15">Most Used Languages</text>
      <rect x="20" y="48" width="300" height="10" rx="5" fill="${card}" />
      <rect x="20" y="48" width="132" height="10" rx="5" fill="#3178C6" />
      <rect x="155" y="48" width="84" height="10" rx="3" fill="#F1E05A" />
      <rect x="242" y="48" width="52" height="10" rx="3" fill="#38BDF8" />
      <rect x="297" y="48" width="23" height="10" rx="3" fill="#E8274B" />
      <text x="20" y="88" fill="${text}" font-family="ui-monospace, monospace" font-size="12">● TypeScript   ● JavaScript</text>
      <text x="20" y="112" fill="${text}" font-family="ui-monospace, monospace" font-size="12">● CSS / HTML   ● ABAP</text>
      <text x="20" y="152" fill="${muted}" font-family="ui-monospace, monospace" font-size="10.5">Live SVG loads via github-readme-stats on GitHub</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const title = kind === 'stats' ? `${username}'s GitHub Stats` : altText || 'GitHub Analytics Widget';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 175" width="430" height="175">
    <rect x="0.5" y="0.5" width="429" height="174" rx="8" fill="${bg}" stroke="${border}" />
    <text x="22" y="34" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="15">${title}</text>
    <text x="22" y="68" fill="${text}" font-family="ui-monospace, monospace" font-size="12.5">Username: ${username}</text>
    <text x="22" y="94" fill="${text}" font-family="ui-monospace, monospace" font-size="12.5">Theme: Tokyo Night · Dark Canvas (#0D1117)</text>
    <text x="22" y="120" fill="${text}" font-family="ui-monospace, monospace" font-size="12.5">Endpoint: github-readme-stats.vercel.app</text>
    <text x="22" y="152" fill="${muted}" font-family="ui-monospace, monospace" font-size="10.5">Public Vercel endpoint temporarily returned 503 — valid URL preserved</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function MarkdownPreview({ markdown, previewTheme, githubUsername }: MarkdownPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackNotice, setFallbackNotice] = useState(false);

  const sanitizedHtml = useMemo(() => {
    const renderer = new marked.Renderer();
    renderer.heading = function ({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = slugifyHeading(text);
      return `<h${depth} id="${id}">${text}</h${depth}>`;
    };

    const rawHtml = marked.parse(markdown, {
      gfm: true,
      breaks: false,
      renderer,
    }) as string;

    return DOMPurify.sanitize(rawHtml, {
      ADD_TAGS: ['picture', 'source'],
      ADD_ATTR: ['align', 'target', 'media', 'srcset', 'width', 'height', 'alt'],
    });
  }, [markdown]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const isDark = previewTheme === 'dark';
    const images = Array.from(root.querySelectorAll('img'));

    const cleanupHandlers: Array<() => void> = [];

    for (const img of images) {
      img.setAttribute('referrerpolicy', 'no-referrer');
      const altText = img.getAttribute('alt') ?? '';
      const src = img.getAttribute('src') ?? '';

      if (src.includes('github-contribution-grid-snake')) {
        const picture = img.closest('picture');
        if (picture) {
          const sources = Array.from(picture.querySelectorAll('source'));
          for (const source of sources) {
            source.remove();
          }
        }
        const targetVariant = isDark
          ? `https://raw.githubusercontent.com/${githubUsername}/${githubUsername}/output/github-contribution-grid-snake-dark.svg`
          : `https://raw.githubusercontent.com/${githubUsername}/${githubUsername}/output/github-contribution-grid-snake.svg`;
        if (img.src !== targetVariant && !img.src.startsWith('data:image/svg+xml')) {
          img.src = targetVariant;
        }
      }

      const applyFallback = () => {
        if (img.src.startsWith('data:image/svg+xml')) return;
        if (src.includes('github-contribution-grid-snake') || altText.toLowerCase().includes('snake')) {
          img.src = buildSnakePreviewSvg(isDark);
        } else if (src.includes('github-readme-activity-graph')) {
          img.src = buildAnalyticsFallbackSvg('activity', isDark, githubUsername, altText);
        } else if (src.includes('/top-langs/')) {
          img.src = buildAnalyticsFallbackSvg('langs', isDark, githubUsername, altText);
        } else if (src.includes('github-readme-stats')) {
          img.src = buildAnalyticsFallbackSvg('stats', isDark, githubUsername, altText);
        } else {
          img.src = buildAnalyticsFallbackSvg('generic', isDark, githubUsername, altText);
        }
        setFallbackNotice(true);
      };

      if (img.complete && img.naturalWidth === 0) {
        applyFallback();
      } else {
        img.addEventListener('error', applyFallback, { once: true });
        cleanupHandlers.push(() => img.removeEventListener('error', applyFallback));
      }
    }

    return () => {
      cleanupHandlers.forEach((fn) => fn());
    };
  }, [sanitizedHtml, previewTheme, githubUsername]);

  const isDark = previewTheme === 'dark';

  return (
    <div
      className={`rounded-xl border transition-colors overflow-hidden ${
        isDark
          ? 'bg-[#0D1117] border-[#30363D] text-[#E6EDF3] gh-theme-dark'
          : 'bg-white border-[#D0D7DE] text-[#1F2328] gh-theme-light'
      }`}
    >
      <div
        className={`flex items-center justify-between px-5 py-3 border-b text-xs font-mono ${
          isDark ? 'border-[#21262D] text-[#8B949E]' : 'border-[#D0D7DE] text-[#656D76]'
        }`}
      >
        <span>
          {githubUsername} / README.md
        </span>
        <span>{isDark ? 'GitHub Dark Default' : 'GitHub Light Default'}</span>
      </div>

      <article
        ref={containerRef}
        className="gh-markdown px-5 py-6 sm:px-9 sm:py-8 overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />

      {fallbackNotice && (
        <div
          className={`px-6 py-3 border-t text-xs ${
            isDark
              ? 'border-[#21262D] text-[#8B949E] bg-[#161B22]/60'
              : 'border-[#D0D7DE] text-[#656D76] bg-[#F6F8FA]'
          }`}
        >
          Some external embeds (rate-limited Vercel stats endpoints or the ungenerated <code className="font-mono">output</code>{' '}
          snake branch) are shown with local preview placeholders; your copyable <code className="font-mono">README.md</code>{' '}
          keeps the exact live URLs intact.
        </div>
      )}
    </div>
  );
}
