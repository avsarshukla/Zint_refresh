import React, { useState } from 'react';
import { ArrowRight, Check, CheckSquare, Copy, Download, RotateCcw, Square } from 'lucide-react';
import type { ChecklistItem, ReleaseConfig, ViewId } from '../types/release';
import { getApkFilename, getTag } from '../lib/generators';

interface OverviewViewProps {
  config: ReleaseConfig;
  checklist: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
  onResetChecklist: () => void;
  onNavigate: (view: ViewId) => void;
  onDownloadWorkflow: () => void;
  onNotify: (message: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  config,
  checklist,
  onToggleCheck,
  onResetChecklist,
  onNavigate,
  onDownloadWorkflow,
  onNotify,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const tag = getTag(config.versionName);
  const apkFilename = getApkFilename(config);
  const releaseTagCmd = `git tag ${tag} && git push origin ${tag}`;

  const steps: ChecklistItem[] = [
    {
      id: 'repo-files',
      title: 'Capacitor and GitHub Actions files added',
      description:
        'capacitor.config.ts, .github/workflows/build-android-apk.yml, and ANDROID_RELEASE.md are already created in this repository.',
    },
    {
      id: 'push-github',
      title: 'Push this project to a GitHub repository',
      description:
        'Sync or commit all project files to your GitHub repo so Actions runners can compile the Android bundle.',
    },
    {
      id: 'actions-perms',
      title: 'Enable GitHub Actions write permissions',
      description:
        'Go to Settings → Actions → General → Workflow permissions and choose Read and write permissions so the workflow can attach APK assets to Releases.',
    },
    {
      id: 'signing-secrets',
      title: 'Add Android signing secrets for release builds',
      description:
        'Skip this step to publish ready-to-install debug APKs immediately, or add your four keystore secrets for signed release APKs.',
      optional: true,
    },
    {
      id: 'push-tag',
      title: `Push release tag ${tag} to trigger the build`,
      description:
        'Pushing any tag starting with v compiles the APK via Gradle, generates a SHA-256 checksum, and creates a GitHub Release.',
      command: releaseTagCmd,
    },
    {
      id: 'download-apk',
      title: 'Download the APK from GitHub Releases',
      description: `Open your repository Releases page and download ${apkFilename} straight to your Android device.`,
    },
  ];

  const requiredSteps = steps.filter((s) => !s.optional);
  const completedRequired = requiredSteps.filter((s) => checklist[s.id]).length;
  const totalCompleted = steps.filter((s) => checklist[s.id]).length;
  const progressPct = Math.round((completedRequired / requiredSteps.length) * 100);

  const handleCopyCommand = async (id: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedId(id);
      onNotify(`Copied: ${command}`);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Clipboard unavailable — select and copy manually.');
    }
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Ship downloadable Android APKs from GitHub Releases
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Your project is wired with Capacitor and an automated GitHub Actions workflow. Push a
            version tag or run the workflow manually to compile your web bundle into an installable
            APK with a SHA-256 checksum.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadWorkflow}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Workflow YAML
          </button>
          <button
            type="button"
            onClick={() => onNavigate('config')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0"
          >
            Configure App
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section
        aria-label="Release configuration summary"
        className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Target APK Artifact</p>
          <p className="mt-1.5 truncate font-mono text-sm font-semibold text-slate-900" title={apkFilename}>
            {apkFilename}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {config.defaultVariant === 'release' ? 'Signed if secrets set' : 'No secrets required'}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Android Package ID</p>
          <p className="mt-1.5 truncate font-mono text-sm font-semibold text-slate-900" title={config.appId}>
            {config.appId}
          </p>
          <p className="mt-1 text-xs text-slate-500">{config.appName}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Release Tag</p>
          <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
            {tag}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            versionCode {config.versionCode}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Release Checklist</p>
          <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
            {completedRequired} / {requiredSteps.length} required ({progressPct}%)
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            {totalCompleted} of {steps.length} total checked
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Release Checklist
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Track each step from pushing the repository to installing the release APK.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetChecklist}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset progress
            </button>
          </div>

          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {steps.map((step, index) => {
              const checked = Boolean(checklist[step.id]);
              return (
                <div key={step.id} className="p-4 transition-colors hover:bg-slate-50/70 sm:p-5">
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleCheck(step.id)}
                      aria-pressed={checked}
                      aria-label={`Mark "${step.title}" as ${checked ? 'incomplete' : 'complete'}`}
                      className="mt-0.5 rounded text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 shrink-0"
                    >
                      {checked ? (
                        <CheckSquare className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Square className="h-5 w-5 text-slate-400" aria-hidden="true" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-mono text-xs tabular-nums text-slate-500">
                          {String(index + 1).padStart(2, '0')}.
                        </span>
                        <h3
                          className={`text-sm font-semibold ${
                            checked ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {step.title}
                        </h3>
                        {step.optional && (
                          <span className="text-xs text-slate-500">· Optional</span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {step.description}
                      </p>

                      {step.command && (
                        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-slate-950 px-3.5 py-2.5">
                          <code className="overflow-x-auto font-mono text-xs text-sky-300 whitespace-nowrap">
                            {step.command}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyCommand(step.id, step.command!)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                          >
                            {copiedId === step.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {copiedId === step.id ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              How the GitHub Action runs
            </h2>
            <ol className="mt-4 divide-y divide-slate-100 text-sm">
              <li className="py-2.5 flex items-start justify-between gap-3">
                <span className="text-slate-700">1. Build web bundle</span>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap">npm run build</span>
              </li>
              <li className="py-2.5 flex items-start justify-between gap-3">
                <span className="text-slate-700">2. Setup Java &amp; Android SDK</span>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap">JDK 21</span>
              </li>
              <li className="py-2.5 flex items-start justify-between gap-3">
                <span className="text-slate-700">3. Sync Capacitor platform</span>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap">cap sync</span>
              </li>
              <li className="py-2.5 flex items-start justify-between gap-3">
                <span className="text-slate-700">4. Compile APK with Gradle</span>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap">assemble*</span>
              </li>
              <li className="py-2.5 flex items-start justify-between gap-3">
                <span className="text-slate-700">5. Publish GitHub Release</span>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap">.apk + .sha256</span>
              </li>
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('files')}
                className="text-xs font-semibold text-sky-700 transition-colors hover:text-sky-900"
              >
                Inspect generated files →
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Triggering a release
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every push to <code className="font-mono text-xs text-slate-900">{config.releaseBranch}</code>{' '}
              automatically builds the APK and publishes it under{' '}
              <span className="font-medium text-slate-900">Releases</span> as{' '}
              <code className="font-mono text-xs text-slate-900">v1.0.&lt;run&gt;</code>. You can also
              push a custom <code className="font-mono text-xs text-slate-900">v*</code> tag or click{' '}
              <span className="font-medium text-slate-900">Run workflow</span> anytime.
            </p>
            <button
              type="button"
              onClick={() => handleCopyCommand('quick-tag', releaseTagCmd)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              {copiedId === 'quick-tag' ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copiedId === 'quick-tag' ? 'Tag command copied' : `Copy ${tag} tag command`}
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
};
