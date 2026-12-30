import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface CodeViewerProps {
  filename: string;
  content: string;
  languageLabel: string;
  downloadName?: string;
  onNotify?: (message: string) => void;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({
  filename,
  content,
  languageLabel,
  downloadName,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      onNotify?.(`Copied ${filename} to clipboard`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify?.('Clipboard unavailable — select and copy manually.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = downloadName ?? filename.split('/').pop() ?? 'config.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify?.(`Downloaded ${link.download}`);
  };

  const lineCount = content.split('\n').length;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-mono text-xs font-semibold text-slate-900">{filename}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            <span>{languageLabel}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{lineCount} lines</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-slate-950 p-4">
        <pre className="font-mono text-xs leading-6 text-slate-100">
          <code>{content}</code>
        </pre>
      </div>
    </div>
  );
};
