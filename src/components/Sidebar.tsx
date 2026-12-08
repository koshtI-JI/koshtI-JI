import { Download, RotateCcw } from 'lucide-react';
import type { DocumentStats, OutlineItem, ProfileOverrides } from '../utils/readmeTransform';

interface SidebarProps {
  overrides: ProfileOverrides;
  outline: OutlineItem[];
  stats: DocumentStats;
  isModified: boolean;
  onChange: (next: ProfileOverrides) => void;
  onReset: () => void;
  onSelectSection: (id: string) => void;
  onDownloadFile: (fileKey: 'readme' | 'heroDark' | 'heroLight' | 'profile3d' | 'guestbook') => void;
}

export function Sidebar({
  overrides,
  outline,
  stats,
  isModified,
  onChange,
  onReset,
  onSelectSection,
  onDownloadFile,
}: SidebarProps) {
  return (
    <aside className="w-full lg:w-[280px] shrink-0 space-y-6">
      <section className="rounded-xl border border-[#21262D] bg-[#161B22] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[#E6EDF3]">Profile Links</h2>
          {isModified && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        <div className="space-y-3.5">
          <div>
            <label htmlFor="github-username" className="block text-xs font-medium text-[#8B949E] mb-1.5">
              GitHub Username
            </label>
            <input
              id="github-username"
              type="text"
              value={overrides.githubUsername}
              onChange={(e) => onChange({ ...overrides, githubUsername: e.target.value })}
              placeholder="koshtI-JI"
              className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-sm font-mono text-[#E6EDF3] placeholder:text-[#6E7681] focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="linkedin-handle" className="block text-xs font-medium text-[#8B949E] mb-1.5">
              LinkedIn Username
            </label>
            <input
              id="linkedin-handle"
              type="text"
              value={overrides.linkedinHandle}
              onChange={(e) => onChange({ ...overrides, linkedinHandle: e.target.value })}
              placeholder="your-linkedin-username"
              className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-sm font-mono text-[#E6EDF3] placeholder:text-[#6E7681] focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email-address" className="block text-xs font-medium text-[#8B949E] mb-1.5">
              Email Address
            </label>
            <input
              id="email-address"
              type="email"
              value={overrides.email}
              onChange={(e) => onChange({ ...overrides, email: e.target.value })}
              placeholder="your-email@example.com"
              className="w-full rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-sm font-mono text-[#E6EDF3] placeholder:text-[#6E7681] focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        <p className="mt-3.5 text-xs leading-relaxed text-[#8B949E]">
          Updates <code className="font-mono text-[#C9D1D9]">README.md</code>, Guestbook issue links, and{' '}
          <code className="font-mono text-[#C9D1D9]">profile-3d.yml</code> live.
        </p>
      </section>

      <section className="rounded-xl border border-[#21262D] bg-[#161B22] p-5">
        <h2 className="text-sm font-semibold text-[#E6EDF3] mb-3">Sections</h2>
        <nav aria-label="README Sections" className="space-y-1">
          {outline.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className="w-full text-left px-2.5 py-1.5 rounded-md text-sm text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#21262D]/70 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-4 pt-4 border-t border-[#21262D] grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-[#8B949E]">Lines</div>
            <div className="font-mono font-semibold text-[#E6EDF3] tabular-nums mt-0.5">{stats.lines}</div>
          </div>
          <div>
            <div className="text-[#8B949E]">Visual Assets</div>
            <div className="font-mono font-semibold text-[#E6EDF3] tabular-nums mt-0.5">{stats.externalEmbeds}</div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#21262D] bg-[#161B22] p-5 space-y-2">
        <h2 className="text-sm font-semibold text-[#E6EDF3] mb-1">Export Repo Files</h2>
        <button
          type="button"
          onClick={() => onDownloadFile('readme')}
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-xs font-mono text-[#E6EDF3] transition-colors cursor-pointer"
        >
          <span>README.md</span>
          <Download className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDownloadFile('heroDark')}
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-xs font-mono text-[#E6EDF3] transition-colors cursor-pointer"
        >
          <span>assets/hero-dark.svg</span>
          <Download className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDownloadFile('heroLight')}
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-xs font-mono text-[#E6EDF3] transition-colors cursor-pointer"
        >
          <span>assets/hero-light.svg</span>
          <Download className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDownloadFile('profile3d')}
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-xs font-mono text-[#E6EDF3] transition-colors cursor-pointer"
        >
          <span>profile-3d.yml</span>
          <Download className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDownloadFile('guestbook')}
          className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-xs font-mono text-[#E6EDF3] transition-colors cursor-pointer"
        >
          <span>guestbook.yml</span>
          <Download className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
        </button>
      </section>
    </aside>
  );
}
