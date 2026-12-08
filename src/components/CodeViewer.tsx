import { Check, Copy, Download } from 'lucide-react';

interface CodeViewerProps {
  filename: string;
  language: string;
  content: string;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}

export function CodeViewer({ filename, language, content, copied, onCopy, onDownload }: CodeViewerProps) {
  const lines = content.split('\n');

  return (
    <div className="rounded-xl border border-[#30363D] bg-[#0D1117] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-3 bg-[#161B22] border-b border-[#21262D]">
        <div className="flex items-center gap-2 text-xs text-[#8B949E] min-w-0">
          <span className="font-mono font-medium text-[#E6EDF3] truncate">{filename}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">{lines.length} lines</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">{language}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#C9D1D9] bg-[#21262D] hover:bg-[#30363D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy Code
              </>
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-[#E6EDF3]">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, index) => (
              <tr key={index} className="hover:bg-[#161B22]/70">
                <td className="select-none pr-4 text-right text-[#6E7681] tabular-nums w-10 align-top">
                  {index + 1}
                </td>
                <td className="whitespace-pre text-[#E6EDF3]">{line || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
