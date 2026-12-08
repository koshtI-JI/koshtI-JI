import { useMemo, useState } from 'react';
import { Check, Copy, Moon, Sun } from 'lucide-react';
import rawReadme from '../README.md?raw';
import rawBlueprintDark from '../assets/blueprint-dark.svg?raw';
import rawBlueprintLight from '../assets/blueprint-light.svg?raw';
import rawRadarDark from '../assets/radar-dark.svg?raw';
import rawArenaWorkflow from '../.github/workflows/arena.yml?raw';
import rawProfile3dWorkflow from '../.github/workflows/profile-3d.yml?raw';
import rawGuestbookWorkflow from '../.github/workflows/guestbook.yml?raw';
import { CodeViewer } from './components/CodeViewer';
import { MarkdownPreview } from './components/MarkdownPreview';
import { Sidebar } from './components/Sidebar';
import {
  DEFAULT_OVERRIDES,
  type ProfileOverrides,
  applyReadmeOverrides,
  applyWorkflowOverrides,
  computeDocumentStats,
  extractOutline,
  sanitizeHandle,
} from './utils/readmeTransform';

type FileKey = 'readme' | 'blueprintDark' | 'blueprintLight' | 'radarDark' | 'arena' | 'profile3d' | 'guestbook';
type ActiveTab = 'preview' | FileKey;

function triggerFileDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('preview');
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [overrides, setOverrides] = useState<ProfileOverrides>(DEFAULT_OVERRIDES);
  const [copiedTarget, setCopiedTarget] = useState<FileKey | null>(null);

  const readmeContent = useMemo(() => applyReadmeOverrides(rawReadme, overrides), [overrides]);
  const profile3dContent = useMemo(
    () => applyWorkflowOverrides(rawProfile3dWorkflow, overrides.githubUsername),
    [overrides.githubUsername],
  );
  const outline = useMemo(() => extractOutline(readmeContent), [readmeContent]);
  const stats = useMemo(() => computeDocumentStats(readmeContent), [readmeContent]);
  const effectiveUsername = sanitizeHandle(overrides.githubUsername, DEFAULT_OVERRIDES.githubUsername);

  const fileRegistry: Record<FileKey, { filename: string; downloadName: string; language: string; content: string }> = {
    readme: {
      filename: 'README.md',
      downloadName: 'README.md',
      language: 'Markdown',
      content: readmeContent,
    },
    blueprintDark: {
      filename: 'assets/blueprint-dark.svg',
      downloadName: 'blueprint-dark.svg',
      language: 'SVG + CSS Animations',
      content: rawBlueprintDark,
    },
    blueprintLight: {
      filename: 'assets/blueprint-light.svg',
      downloadName: 'blueprint-light.svg',
      language: 'SVG + CSS Animations',
      content: rawBlueprintLight,
    },
    radarDark: {
      filename: 'assets/radar-dark.svg',
      downloadName: 'radar-dark.svg',
      language: 'SVG + CSS Animations',
      content: rawRadarDark,
    },
    arena: {
      filename: '.github/workflows/arena.yml',
      downloadName: 'arena.yml',
      language: 'GitHub Actions YAML',
      content: rawArenaWorkflow,
    },
    profile3d: {
      filename: '.github/workflows/profile-3d.yml',
      downloadName: 'profile-3d.yml',
      language: 'GitHub Actions YAML',
      content: profile3dContent,
    },
    guestbook: {
      filename: '.github/workflows/guestbook.yml',
      downloadName: 'guestbook.yml',
      language: 'GitHub Actions YAML',
      content: rawGuestbookWorkflow,
    },
  };

  const isModified =
    overrides.githubUsername !== DEFAULT_OVERRIDES.githubUsername ||
    overrides.linkedinHandle !== DEFAULT_OVERRIDES.linkedinHandle ||
    overrides.email !== DEFAULT_OVERRIDES.email;

  async function handleCopy(target: FileKey) {
    const text = fileRegistry[target].content;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedTarget(target);
    window.setTimeout(() => {
      setCopiedTarget((current) => (current === target ? null : current));
    }, 2000);
  }

  function handleSelectSection(id: string) {
    setActiveTab('preview');
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  const tabs: Array<{ key: ActiveTab; label: string; mono?: boolean }> = [
    { key: 'preview', label: 'Live Preview' },
    { key: 'readme', label: 'README.md', mono: true },
    { key: 'blueprintDark', label: 'blueprint.svg', mono: true },
    { key: 'radarDark', label: 'radar.svg', mono: true },
    { key: 'arena', label: 'arena.yml', mono: true },
    { key: 'profile3d', label: 'profile-3d.yml', mono: true },
    { key: 'guestbook', label: 'guestbook.yml', mono: true },
  ];

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3] flex flex-col">
      <header className="sticky top-0 z-20 border-b border-[#21262D] bg-[#0D1117]/95 backdrop-blur">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-sm font-medium min-w-0">
            <span className="font-semibold tracking-tight text-[#E6EDF3] whitespace-nowrap">Om Koshti</span>
            <span className="text-[#6E7681]" aria-hidden="true">/</span>
            <span className="font-mono text-[#8B949E] truncate">{effectiveUsername} Dual-Core Profile</span>
          </div>

          <button
            type="button"
            onClick={() => handleCopy('readme')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedTarget === 'readme' ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Copied README.md
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy README.md
              </>
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col-reverse lg:flex-row items-start gap-6">
          <Sidebar
            overrides={overrides}
            outline={outline}
            stats={stats}
            isModified={isModified}
            onChange={setOverrides}
            onReset={() => setOverrides(DEFAULT_OVERRIDES)}
            onSelectSection={handleSelectSection}
            onDownloadFile={(key) => triggerFileDownload(fileRegistry[key].downloadName, fileRegistry[key].content)}
          />

          <section className="flex-1 min-w-0 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Workspace views"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#161B22] border border-[#21262D] overflow-x-auto max-w-full"
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      tab.mono ? 'font-mono' : ''
                    } ${
                      activeTab === tab.key
                        ? 'bg-[#21262D] text-[#E6EDF3]'
                        : 'text-[#8B949E] hover:text-[#E6EDF3]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'preview' && (
                <div
                  role="group"
                  aria-label="Preview theme"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#161B22] border border-[#21262D]"
                >
                  <button
                    type="button"
                    aria-pressed={previewTheme === 'dark'}
                    onClick={() => setPreviewTheme('dark')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      previewTheme === 'dark'
                        ? 'bg-[#21262D] text-[#E6EDF3]'
                        : 'text-[#8B949E] hover:text-[#E6EDF3]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    Dark
                  </button>
                  <button
                    type="button"
                    aria-pressed={previewTheme === 'light'}
                    onClick={() => setPreviewTheme('light')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      previewTheme === 'light'
                        ? 'bg-[#21262D] text-[#E6EDF3]'
                        : 'text-[#8B949E] hover:text-[#E6EDF3]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    Light
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'preview' ? (
              <MarkdownPreview
                markdown={readmeContent}
                previewTheme={previewTheme}
                githubUsername={effectiveUsername}
              />
            ) : (
              <CodeViewer
                filename={fileRegistry[activeTab].filename}
                language={fileRegistry[activeTab].language}
                content={fileRegistry[activeTab].content}
                copied={copiedTarget === activeTab}
                onCopy={() => handleCopy(activeTab)}
                onDownload={() =>
                  triggerFileDownload(fileRegistry[activeTab].downloadName, fileRegistry[activeTab].content)
                }
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
