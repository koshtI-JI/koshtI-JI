import { useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import blueprintDarkSvg from '../../assets/blueprint-dark.svg?raw';
import blueprintLightSvg from '../../assets/blueprint-light.svg?raw';
import radarDarkSvg from '../../assets/radar-dark.svg?raw';
import radarLightSvg from '../../assets/radar-light.svg?raw';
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
import { ArenaPlayground } from './ArenaPlayground';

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

/**
 * Generates an authentic isometric 3D contribution city SVG preview matching
 * yoshi389111/github-profile-3d-contrib (night-view for dark, gitblock for light).
 */
function buildIsometricCitySvg(isDark: boolean, username: string): string {
  const bg = isDark ? '#0B101B' : '#FFFFFF';
  const border = isDark ? '#1E2B3D' : '#D0D7DE';
  const titleColor = isDark ? '#38BDF8' : '#0284C7';
  const muted = isDark ? '#7D8FA3' : '#64748B';
  const baseTop = isDark ? '#131C2B' : '#F1F5F9';
  const baseLeft = isDark ? '#0F1623' : '#E2E8F0';
  const baseRight = isDark ? '#0C121D' : '#CBD5E1';

  const palettesDark = [
    { top: '#182436', left: '#121C2B', right: '#0E1623' },
    { top: '#0369A1', left: '#075985', right: '#0C4A6E' },
    { top: '#0EA5E9', left: '#0284C7', right: '#0369A1' },
    { top: '#38BDF8', left: '#0EA5E9', right: '#0284C7' },
    { top: '#818CF8', left: '#6366F1', right: '#4F46E5' },
  ];

  const palettesLight = [
    { top: '#EBEDF0', left: '#DCE0E5', right: '#CFD5DC' },
    { top: '#9BE9A8', left: '#7DD68D', right: '#63C275' },
    { top: '#40C463', left: '#30A850', right: '#248E40' },
    { top: '#30A14E', left: '#23863D', right: '#1B6E30' },
    { top: '#0284C7', left: '#0369A1', right: '#075985' },
  ];

  const palettes = isDark ? palettesDark : palettesLight;

  const cols = 22;
  const rows = 7;
  const tileW = 13;
  const tileH = 6.5;
  const originX = 248;
  const originY = 134;

  const blocks: string[] = [];

  // Isometric platform base
  const p0x = originX;
  const p0y = originY - tileH;
  const p1x = originX + cols * tileW;
  const p1y = originY + cols * tileH - tileH;
  const p2x = originX + (cols - rows) * tileW;
  const p2y = originY + (cols + rows) * tileH - tileH;
  const p3x = originX - rows * tileW;
  const p3y = originY + rows * tileH - tileH;

  blocks.push(
    `<polygon points="${p0x},${p0y} ${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}" fill="${baseTop}" />`,
    `<polygon points="${p3x},${p3y} ${p2x},${p2y} ${p2x},${p2y + 13} ${p3x},${p3y + 13}" fill="${baseLeft}" />`,
    `<polygon points="${p2x},${p2y} ${p1x},${p1y} ${p1x},${p1y + 13} ${p2x},${p2y + 13}" fill="${baseRight}" />`,
  );

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const seed = (c * 13 + r * 29 + c * r * 3) % 17;
      let level = 0;
      if (seed === 1 || seed === 7) level = 4;
      else if (seed === 3 || seed === 11 || seed === 14) level = 3;
      else if (seed === 2 || seed === 6 || seed === 9) level = 2;
      else if (seed === 0 || seed === 5 || seed === 12) level = 1;

      const h = level === 0 ? 3 : 9 + level * 12;
      const cx = originX + (c - r) * tileW;
      const cy = originY + (c + r) * tileH;
      const pal = palettes[level];

      const topPoly = `${cx},${cy - h - tileH} ${cx + tileW - 1},${cy - h} ${cx},${cy - h + tileH - 0.5} ${cx - tileW + 1},${cy - h}`;
      const leftPoly = `${cx - tileW + 1},${cy - h} ${cx},${cy - h + tileH - 0.5} ${cx},${cy + tileH - 0.5} ${cx - tileW + 1},${cy}`;
      const rightPoly = `${cx},${cy - h + tileH - 0.5} ${cx + tileW - 1},${cy - h} ${cx + tileW - 1},${cy} ${cx},${cy + tileH - 0.5}`;

      blocks.push(
        `<polygon points="${leftPoly}" fill="${pal.left}" />`,
        `<polygon points="${rightPoly}" fill="${pal.right}" />`,
        `<polygon points="${topPoly}" fill="${pal.top}" />`,
      );
    }
  }

  return svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 385" width="840" height="385">
      <rect x="0.5" y="0.5" width="839" height="384" rx="14" fill="${bg}" stroke="${border}" />
      <text x="28" y="34" fill="${titleColor}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="700" font-size="16">3D Isometric Contribution City · @${username}</text>
      <text x="812" y="34" text-anchor="end" fill="${muted}" font-family="ui-monospace, monospace" font-size="11">${isDark ? 'profile-night-view.svg (Dark)' : 'profile-gitblock.svg (Light)'}</text>
      <g transform="translate(88, 20)">
        ${blocks.join('')}
      </g>
      <text x="420" y="366" text-anchor="middle" fill="${muted}" font-family="ui-monospace, monospace" font-size="11">Live preview render — push .github/workflows/profile-3d.yml to generate real commit towers automatically</text>
    </svg>`,
  );
}

function buildAnalyticsFallbackSvg(
  kind: 'stats' | 'langs' | 'generic',
  isDark: boolean,
  username: string,
  altText: string,
): string {
  const bg = isDark ? '#0D1117' : '#FFFFFF';
  const card = isDark ? '#161B22' : '#F6F8FA';
  const border = isDark ? '#21262D' : '#D0D7DE';
  const accent = isDark ? '#38BDF8' : '#0284C7';
  const text = isDark ? '#E6EDF3' : '#1F2328';
  const muted = isDark ? '#8B949E' : '#656D76';

  if (kind === 'langs') {
    return svgToDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 170" width="340" height="170">
        <rect x="0.5" y="0.5" width="339" height="169" rx="8" fill="${bg}" stroke="${border}" />
        <text x="20" y="32" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="15">Most Used Languages</text>
        <rect x="20" y="48" width="300" height="10" rx="5" fill="${card}" />
        <rect x="20" y="48" width="132" height="10" rx="5" fill="#3178C6" />
        <rect x="155" y="48" width="84" height="10" rx="3" fill="#F1E05A" />
        <rect x="242" y="48" width="52" height="10" rx="3" fill="#38BDF8" />
        <rect x="297" y="48" width="23" height="10" rx="3" fill="#E8274B" />
        <text x="20" y="88" fill="${text}" font-family="ui-monospace, monospace" font-size="12">● TypeScript   ● JavaScript</text>
        <text x="20" y="112" fill="${text}" font-family="ui-monospace, monospace" font-size="12">● CSS / HTML   ● ABAP</text>
        <text x="20" y="148" fill="${muted}" font-family="ui-monospace, monospace" font-size="10.5">Live SVG loads via github-readme-stats on GitHub</text>
      </svg>`,
    );
  }

  const title = kind === 'stats' ? `${username}'s GitHub Stats` : altText || 'GitHub Analytics Widget';
  return svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 170" width="430" height="170">
      <rect x="0.5" y="0.5" width="429" height="169" rx="8" fill="${bg}" stroke="${border}" />
      <text x="22" y="34" fill="${accent}" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="600" font-size="15">${title}</text>
      <text x="22" y="68" fill="${text}" font-family="ui-monospace, monospace" font-size="12.5">Username: ${username}</text>
      <text x="22" y="94" fill="${text}" font-family="ui-monospace, monospace" font-size="12.5">Theme: Tokyo Night · Dark Canvas (#0D1117)</text>
      <text x="22" y="148" fill="${muted}" font-family="ui-monospace, monospace" font-size="10.5">External Vercel stats temporarily rate-limited — valid URL preserved</text>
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

    for (const img of images) {
      img.setAttribute('referrerpolicy', 'no-referrer');
      const altText = img.getAttribute('alt') ?? '';
      if (!img.dataset.origSrc) {
        img.dataset.origSrc = img.getAttribute('src') ?? '';
      }
      const rawSrc = img.dataset.origSrc;

      // Strip <source> tags inside <picture> during preview so our Dark/Light toggle controls morphing cleanly
      const picture = img.closest('picture');
      if (picture) {
        const sources = Array.from(picture.querySelectorAll('source'));
        for (const source of sources) {
          source.remove();
        }
      }

      // Bind local custom animated SVGs directly via data URI for instant live Dark/Light morphing
      const localSvgMap: Array<[string, string, string]> = [
        ['assets/blueprint-', blueprintDarkSvg, blueprintLightSvg],
        ['assets/radar-', radarDarkSvg, radarLightSvg],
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

      // 3D Isometric Contribution City auto-morphs Dark/Light and renders live isometric preview
      if (rawSrc.includes('profile-3d-contrib/')) {
        img.src = buildIsometricCitySvg(isDark, githubUsername);
        setFallbackNotice(true);
        continue;
      }

      const applyFallback = () => {
        if (img.src.startsWith('data:image/svg+xml')) return;
        if (rawSrc.includes('/top-langs/')) {
          img.src = buildAnalyticsFallbackSvg('langs', isDark, githubUsername, altText);
        } else if (rawSrc.includes('github-readme-stats')) {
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
            3D Isometric City renders locally in preview until{' '}
            <code className="font-mono">.github/workflows/profile-3d.yml</code> runs on GitHub. All{' '}
            <code className="font-mono">&lt;picture&gt;</code> auto-morphing paths remain exact in{' '}
            <code className="font-mono">README.md</code>.
          </div>
        )}
      </div>

      <ArenaPlayground isDark={isDark} />
    </div>
  );
}
