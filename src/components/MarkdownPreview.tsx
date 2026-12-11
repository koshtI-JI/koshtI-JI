import { useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import blueprintDarkSvg from '../../assets/blueprint-dark.svg?raw';
import blueprintLightSvg from '../../assets/blueprint-light.svg?raw';
import radarDarkSvg from '../../assets/radar-dark.svg?raw';
import radarLightSvg from '../../assets/radar-light.svg?raw';
import credentialsDarkSvg from '../../assets/credentials-dark.svg?raw';
import credentialsLightSvg from '../../assets/credentials-light.svg?raw';
import footerDarkSvg from '../../assets/footer-dark.svg?raw';
import footerLightSvg from '../../assets/footer-light.svg?raw';
import projCglDarkSvg from '../../assets/proj-cgl-dark.svg?raw';
import projCglLightSvg from '../../assets/proj-cgl-light.svg?raw';
import projPortfolioDarkSvg from '../../assets/proj-portfolio-dark.svg?raw';
import projPortfolioLightSvg from '../../assets/proj-portfolio-light.svg?raw';
import projMetaDarkSvg from '../../assets/proj-meta-dark.svg?raw';
import projMetaLightSvg from '../../assets/proj-meta-light.svg?raw';
import projSaasDarkSvg from '../../assets/proj-saas-dark.svg?raw';
import projSaasLightSvg from '../../assets/proj-saas-light.svg?raw';
import projSapDarkSvg from '../../assets/proj-sap-dark.svg?raw';
import projSapLightSvg from '../../assets/proj-sap-light.svg?raw';

interface MarkdownPreviewProps {
  markdown: string;
  previewTheme: 'dark' | 'light';
  githubUsername: string;
}

function slugifyHeading(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/`/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildAnalyticsFallbackSvg(
  kind: 'streak' | 'langs' | 'generic',
  isDark: boolean,
  username: string,
  altText: string,
): string {
  const bg = isDark ? '#0D1117' : '#FFFFFF';
  const card = isDark ? '#161B22' : '#F6F8FA';
  const border = isDark ? '#21262D' : '#D0D7DE';
  const accent = isDark ? '#38BDF8' : '#0284C7';
  const amber = isDark ? '#FBBF24' : '#D97706';
  const text = isDark ? '#E6EDF3' : '#1F2328';
  const muted = isDark ? '#8B949E' : '#656D76';

  if (kind === 'langs') {
    return svgToDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 172" width="340" height="172">
        <rect x="0.5" y="0.5" width="339" height="171" rx="10" fill="${bg}" stroke="${border}" />
        <text x="20" y="34" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="14.5">Most Used Languages</text>
        <rect x="20" y="50" width="300" height="9" rx="4.5" fill="${card}" />
        <rect x="20" y="50" width="132" height="9" rx="4.5" fill="#3178C6" />
        <rect x="155" y="50" width="84" height="9" rx="3" fill="#F1E05A" />
        <rect x="242" y="50" width="52" height="9" rx="3" fill="#38BDF8" />
        <rect x="297" y="50" width="23" height="9" rx="3" fill="#F59E0B" />
        <text x="20" y="90" fill="${text}" font-family="ui-monospace, monospace" font-size="11.5">TypeScript 44%   JavaScript 28%</text>
        <text x="20" y="114" fill="${text}" font-family="ui-monospace, monospace" font-size="11.5">CSS / HTML 19%   ABAP 9%</text>
        <text x="20" y="150" fill="${muted}" font-family="ui-monospace, monospace" font-size="10">Live card loads via github-readme-stats on GitHub</text>
      </svg>`,
    );
  }

  if (kind === 'streak') {
    return svgToDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 172" width="430" height="172">
        <rect x="0.5" y="0.5" width="429" height="171" rx="10" fill="${bg}" stroke="${border}" />
        <text x="22" y="34" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="14.5">GitHub Contribution Streak · @${username}</text>
        <line x1="22" y1="50" x2="408" y2="50" stroke="${border}" />
        <text x="84" y="96" text-anchor="middle" fill="${text}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="700" font-size="20">Live</text>
        <text x="84" y="116" text-anchor="middle" fill="${muted}" font-family="ui-monospace, monospace" font-size="10">Total Commits</text>
        <circle cx="215" cy="92" r="28" fill="none" stroke="${accent}" stroke-width="2.5" />
        <text x="215" y="97" text-anchor="middle" fill="${amber}" font-family="ui-monospace, monospace" font-weight="700" font-size="14">SYNC</text>
        <text x="346" y="96" text-anchor="middle" fill="${text}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="700" font-size="20">Auto</text>
        <text x="346" y="116" text-anchor="middle" fill="${muted}" font-family="ui-monospace, monospace" font-size="10">Longest Streak</text>
        <text x="215" y="152" text-anchor="middle" fill="${muted}" font-family="ui-monospace, monospace" font-size="10">Renders real commit streak automatically on github.com/${username}</text>
      </svg>`,
    );
  }

  return svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 172" width="430" height="172">
      <rect x="0.5" y="0.5" width="429" height="171" rx="10" fill="${bg}" stroke="${border}" />
      <text x="22" y="34" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="14.5">${altText || 'GitHub Activity Widget'}</text>
      <text x="22" y="72" fill="${text}" font-family="ui-monospace, monospace" font-size="12">Profile: @${username}</text>
      <text x="22" y="150" fill="${muted}" font-family="ui-monospace, monospace" font-size="10">External badge preview fallback — exact URL preserved in README.md</text>
    </svg>`,
  );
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
      ADD_TAGS: ['picture', 'source', 'details', 'summary'],
      ADD_ATTR: ['align', 'target', 'media', 'srcset', 'width', 'height', 'alt', 'open', 'valign'],
    });
  }, [markdown]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const isDark = previewTheme === 'dark';
    const images = Array.from(root.querySelectorAll('img'));
    const cleanupHandlers: Array<() => void> = [];
    setFallbackNotice(false);

    for (const img of images) {
      img.setAttribute('referrerpolicy', 'no-referrer');
      const altText = img.getAttribute('alt') ?? '';
      if (!img.dataset.origSrc) {
        img.dataset.origSrc = img.getAttribute('src') ?? '';
      }
      const rawSrc = img.dataset.origSrc;

      const picture = img.closest('picture');
      if (picture) {
        const sources = Array.from(picture.querySelectorAll('source'));
        for (const source of sources) {
          source.remove();
        }
      }

      const localSvgMap: Array<[string, string, string]> = [
        ['assets/blueprint-', blueprintDarkSvg, blueprintLightSvg],
        ['assets/radar-', radarDarkSvg, radarLightSvg],
        ['assets/credentials-', credentialsDarkSvg, credentialsLightSvg],
        ['assets/footer-', footerDarkSvg, footerLightSvg],
        ['assets/proj-cgl-', projCglDarkSvg, projCglLightSvg],
        ['assets/proj-portfolio-', projPortfolioDarkSvg, projPortfolioLightSvg],
        ['assets/proj-meta-', projMetaDarkSvg, projMetaLightSvg],
        ['assets/proj-saas-', projSaasDarkSvg, projSaasLightSvg],
        ['assets/proj-sap-', projSapDarkSvg, projSapLightSvg],
      ];

      const matchedLocal = localSvgMap.find(([prefix]) => rawSrc.includes(prefix));
      if (matchedLocal) {
        const [, darkSvg, lightSvg] = matchedLocal;
        img.src = svgToDataUri(isDark ? darkSvg : lightSvg);
        continue;
      }

      const applyFallback = () => {
        if (img.src.startsWith('data:image/svg+xml')) return;
        if (rawSrc.includes('/top-langs/')) {
          img.src = buildAnalyticsFallbackSvg('langs', isDark, githubUsername, altText);
        } else if (rawSrc.includes('streak-stats')) {
          img.src = buildAnalyticsFallbackSvg('streak', isDark, githubUsername, altText);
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
    <div className="space-y-4">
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
          <span>{githubUsername} / README.md</span>
          <span>{isDark ? 'Dual-Core Obsidian Blueprint' : 'Swiss Drafting Light Mode'}</span>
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
            External GitHub activity badges use a local fallback when rate-limited in preview — all live URLs and{' '}
            <code className="font-mono">&lt;picture&gt;</code> paths remain exact in{' '}
            <code className="font-mono">README.md</code>.
          </div>
        )}
      </div>
    </div>
  );
}
