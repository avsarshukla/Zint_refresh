import React from 'react';
import { RotateCcw, ArrowRight } from 'lucide-react';
import type { BuildVariant, ReleaseConfig, ViewId } from '../types/release';
import { computeVersionCode, getApkFilename, sanitizeSlug, validateConfig } from '../lib/generators';

interface ConfigViewProps {
  config: ReleaseConfig;
  onChange: (next: ReleaseConfig) => void;
  onReset: () => void;
  onNavigate: (view: ViewId) => void;
}

export const ConfigView: React.FC<ConfigViewProps> = ({
  config,
  onChange,
  onReset,
  onNavigate,
}) => {
  const errors = validateConfig(config);
  const errorCount = Object.keys(errors).length;

  const update = <K extends keyof ReleaseConfig>(key: K, value: ReleaseConfig[K]) => {
    const next = { ...config, [key]: value };
    if (key === 'versionName' && typeof value === 'string') {
      next.versionCode = computeVersionCode(value, config.versionCode);
    }
    if (key === 'appName' && typeof value === 'string' && config.packageSlug === sanitizeSlug(config.appName)) {
      next.packageSlug = sanitizeSlug(value);
    }
    onChange(next);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Android &amp; Release Configuration
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Changes update your generated Capacitor config, GitHub Actions workflow, and mobile
            preview automatically.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset defaults
          </button>
          <button
            type="button"
            onClick={() => onNavigate('files')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            View generated files
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {errorCount > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {errorCount} configuration {errorCount === 1 ? 'field needs' : 'fields need'} attention
          before pushing your workflow.
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Application Identity
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Used inside capacitor.config.ts and the compiled Android APK manifest.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cfg-appName" className="block text-xs font-medium text-slate-700">
                  App Name
                </label>
                <input
                  id="cfg-appName"
                  type="text"
                  value={config.appName}
                  onChange={(e) => update('appName', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                  placeholder="My Mobile App"
                />
                {errors.appName && (
                  <p className="mt-1 text-xs text-red-700">{errors.appName}</p>
                )}
              </div>

              <div>
                <label htmlFor="cfg-appId" className="block text-xs font-medium text-slate-700">
                  Application ID (Package Name)
                </label>
                <input
                  id="cfg-appId"
                  type="text"
                  value={config.appId}
                  onChange={(e) => update('appId', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                  placeholder="com.company.app"
                />
                {errors.appId && <p className="mt-1 text-xs text-red-700">{errors.appId}</p>}
              </div>

              <div>
                <label htmlFor="cfg-versionName" className="block text-xs font-medium text-slate-700">
                  Version Name
                </label>
                <input
                  id="cfg-versionName"
                  type="text"
                  value={config.versionName}
                  onChange={(e) => update('versionName', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                  placeholder="1.0.0"
                />
                {errors.versionName && (
                  <p className="mt-1 text-xs text-red-700">{errors.versionName}</p>
                )}
              </div>

              <div>
                <label htmlFor="cfg-versionCode" className="block text-xs font-medium text-slate-700">
                  Android versionCode
                </label>
                <input
                  id="cfg-versionCode"
                  type="number"
                  min={1}
                  value={config.versionCode}
                  onChange={(e) => update('versionCode', Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
                <p className="mt-1 text-xs text-slate-500">Auto-computed from semver tags.</p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Build &amp; Release Pipeline
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Controls the generated GitHub Actions workflow inputs and APK output filename.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cfg-packageSlug" className="block text-xs font-medium text-slate-700">
                  Artifact File Prefix
                </label>
                <input
                  id="cfg-packageSlug"
                  type="text"
                  value={config.packageSlug}
                  onChange={(e) => update('packageSlug', sanitizeSlug(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>

              <div>
                <label htmlFor="cfg-branch" className="block text-xs font-medium text-slate-700">
                  Default CI Branch
                </label>
                <input
                  id="cfg-branch"
                  type="text"
                  value={config.releaseBranch}
                  onChange={(e) => update('releaseBranch', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>

              <div>
                <label htmlFor="cfg-webDir" className="block text-xs font-medium text-slate-700">
                  Web Build Directory
                </label>
                <input
                  id="cfg-webDir"
                  type="text"
                  value={config.webDir}
                  onChange={(e) => update('webDir', e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
                {errors.webDir && <p className="mt-1 text-xs text-red-700">{errors.webDir}</p>}
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700">Default Build Variant</span>
                <div className="mt-1.5 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {(['debug', 'release'] as BuildVariant[]).map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => update('defaultVariant', variant)}
                      className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                        config.defaultVariant === variant
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Android WebView &amp; Splash Screen
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cfg-bg" className="block text-xs font-medium text-slate-700">
                  Background &amp; Splash Color
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Pick splash background color"
                    value={/^#[0-9a-fA-F]{6}$/.test(config.backgroundColor) ? config.backgroundColor : '#0f172a'}
                    onChange={(e) => update('backgroundColor', e.target.value)}
                    className="h-9 w-10 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                  />
                  <input
                    id="cfg-bg"
                    type="text"
                    value={config.backgroundColor}
                    onChange={(e) => update('backgroundColor', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                  />
                </div>
                {errors.backgroundColor && (
                  <p className="mt-1 text-xs text-red-700">{errors.backgroundColor}</p>
                )}
              </div>

              <div>
                <label htmlFor="cfg-splashDuration" className="block text-xs font-medium text-slate-700">
                  Splash Duration (ms)
                </label>
                <input
                  id="cfg-splashDuration"
                  type="number"
                  min={0}
                  max={5000}
                  step={100}
                  value={config.launchShowDuration}
                  onChange={(e) =>
                    update('launchShowDuration', Math.min(5000, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700">Android Scheme</span>
                <div className="mt-1.5 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {(['https', 'http'] as const).map((scheme) => (
                    <button
                      key={scheme}
                      type="button"
                      onClick={() => update('androidScheme', scheme)}
                      className={`flex-1 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                        config.androidScheme === scheme
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {scheme}://
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-end pb-1.5">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={config.allowMixedContent}
                    onChange={(e) => update('allowMixedContent', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-sky-600"
                  />
                  Allow mixed HTTP/HTTPS content
                </label>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Output Preview
            </h2>
            <dl className="mt-4 divide-y divide-slate-100 text-xs">
              <div className="py-2.5">
                <dt className="text-slate-500">Debug APK</dt>
                <dd className="mt-1 break-all font-mono font-medium text-slate-900">
                  {getApkFilename(config, 'debug')}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-slate-500">Signed Release APK</dt>
                <dd className="mt-1 break-all font-mono font-medium text-slate-900">
                  {getApkFilename(config, 'release')}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-slate-500">Checksum File</dt>
                <dd className="mt-1 break-all font-mono font-medium text-slate-900">
                  {getApkFilename(config)}.sha256
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-slate-500">Storage</dt>
                <dd className="mt-1 text-slate-700">Saved locally in your browser.</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
