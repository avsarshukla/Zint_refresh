import React, { useMemo, useState } from 'react';
import type { ReleaseConfig } from '../types/release';
import {
  generateCapacitorConfig,
  generateReleaseGuide,
  generateWorkflowYaml,
} from '../lib/generators';
import { CodeViewer } from './CodeViewer';

interface FilesViewProps {
  config: ReleaseConfig;
  onNotify: (message: string) => void;
}

type FileTab = 'workflow' | 'capacitor' | 'guide';

export const FilesView: React.FC<FilesViewProps> = ({ config, onNotify }) => {
  const [activeTab, setActiveTab] = useState<FileTab>('workflow');

  const files = useMemo(
    () => ({
      workflow: {
        label: 'GitHub Actions Workflow',
        filename: '.github/workflows/build-android-apk.yml',
        downloadName: 'build-android-apk.yml',
        languageLabel: 'YAML',
        description:
          'Place this file under .github/workflows/ so GitHub Actions builds and publishes your APK automatically on tag pushes or manual runs.',
        content: generateWorkflowYaml(config),
      },
      capacitor: {
        label: 'Capacitor Config',
        filename: 'capacitor.config.ts',
        downloadName: 'capacitor.config.ts',
        languageLabel: 'TypeScript',
        description:
          'Place this file in your project root to define your Android package ID, app name, web output directory, and splash screen defaults.',
        content: generateCapacitorConfig(config),
      },
      guide: {
        label: 'Release Guide',
        filename: 'ANDROID_RELEASE.md',
        downloadName: 'ANDROID_RELEASE.md',
        languageLabel: 'Markdown',
        description:
          'A concise README checklist tailored to your exact app ID, release tag, and output APK filename.',
        content: generateReleaseGuide(config),
      },
    }),
    [config]
  );

  const selected = files[activeTab];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Generated Workflow &amp; Config Files
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Review, copy, or download customized configuration files built from your current settings.
          Default versions are already saved in this repository.
        </p>

        <div className="mt-5 inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['workflow', 'capacitor', 'guide'] as FileTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {files[tab].label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-slate-600">{selected.description}</p>

      <CodeViewer
        filename={selected.filename}
        downloadName={selected.downloadName}
        languageLabel={selected.languageLabel}
        content={selected.content}
        onNotify={onNotify}
      />
    </div>
  );
};
