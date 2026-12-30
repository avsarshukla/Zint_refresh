import React, { useState } from 'react';
import { Download, Play, Smartphone, Wifi, WifiOff } from 'lucide-react';
import type { ReleaseConfig } from '../types/release';
import { getApkFilename, getTag } from '../lib/generators';

interface PreviewViewProps {
  config: ReleaseConfig;
}

type PreviewScreen = 'release' | 'shell';

export const PreviewView: React.FC<PreviewViewProps> = ({ config }) => {
  const [screen, setScreen] = useState<PreviewScreen>('release');
  const [showSplash, setShowSplash] = useState(false);
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  const tag = getTag(config.versionName);
  const apkFilename = getApkFilename(config);

  const replaySplash = () => {
    setShowSplash(true);
    const duration = Math.min(2500, Math.max(600, config.launchShowDuration || 1200));
    window.setTimeout(() => setShowSplash(false), duration);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Mobile &amp; Release Asset Preview
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Preview how your GitHub Release download card and Capacitor Android shell appear on a
            phone.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setScreen('release')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              screen === 'release'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Release Page
          </button>
          <button
            type="button"
            onClick={() => setScreen('shell')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              screen === 'shell'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Android App Shell
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex justify-center lg:col-span-6">
          <div className="relative w-full max-w-[320px] overflow-hidden rounded-[2.25rem] border-[8px] border-slate-900 bg-white shadow-xl">
            <div
              className="flex items-center justify-between px-5 py-2.5 text-[11px] font-medium text-white"
              style={{
                backgroundColor:
                  /^#[0-9a-fA-F]{6}$/.test(config.backgroundColor)
                    ? config.backgroundColor
                    : '#0f172a',
              }}
            >
              <span className="font-mono tabular-nums">9:41</span>
              <span className="flex items-center gap-1.5">
                {simulatedOffline ? (
                  <WifiOff className="h-3 w-3 text-amber-300" aria-hidden="true" />
                ) : (
                  <Wifi className="h-3 w-3" aria-hidden="true" />
                )}
                <span>5G</span>
              </span>
            </div>

            <div className="relative min-h-[500px] bg-slate-50">
              {showSplash ? (
                <div
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center text-white"
                  style={{
                    backgroundColor:
                      /^#[0-9a-fA-F]{6}$/.test(config.backgroundColor)
                        ? config.backgroundColor
                        : '#0f172a',
                  }}
                >
                  <img
                    src="/icon.svg"
                    alt={`${config.appName} icon`}
                    className="h-20 w-20 rounded-2xl"
                  />
                  <p className="mt-4 font-display text-lg font-semibold">{config.appName}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-300">{config.appId}</p>
                </div>
              ) : screen === 'release' ? (
                <div className="space-y-4 p-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-500">GitHub Releases · Preview</p>
                    <h2 className="mt-1 font-display text-base font-bold text-slate-900">
                      Release {tag} ({config.defaultVariant})
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Download the APK below to install {config.appName} directly on your Android
                      device.
                    </p>
                    <div className="mt-3 divide-y divide-slate-100 text-[11px]">
                      <div className="flex justify-between py-1.5">
                        <span className="text-slate-500">Version</span>
                        <span className="font-mono tabular-nums text-slate-900">
                          {config.versionName} ({config.versionCode})
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-slate-500">Variant</span>
                        <span className="font-mono text-slate-900">{config.defaultVariant}</span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-[11px] font-semibold text-slate-700">
                      Assets (2)
                    </div>
                    <div className="divide-y divide-slate-100">
                      <div className="flex items-center justify-between gap-2 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <Download className="h-3.5 w-3.5 shrink-0 text-sky-700" aria-hidden="true" />
                          <span className="truncate font-mono text-[11px] font-medium text-sky-700">
                            {apkFilename}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">.apk</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <Download className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="truncate font-mono text-[11px] text-slate-600">
                            {apkFilename}.sha256
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">sha256</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[500px] flex-col">
                  <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
                    <img
                      src="/icon.svg"
                      alt={`${config.appName} app icon`}
                      className="h-8 w-8 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-slate-900">
                        {config.appName}
                      </p>
                      <p className="truncate font-mono text-[10px] text-slate-500">
                        {config.androidScheme}://localhost
                      </p>
                    </div>
                  </div>

                  {simulatedOffline && (
                    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] font-medium text-amber-900">
                      Offline mode — showing cached web bundle.
                    </div>
                  )}

                  <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <Smartphone className="h-8 w-8 text-slate-400" aria-hidden="true" />
                    <p className="mt-3 font-display text-sm font-semibold text-slate-900">
                      Your web app runs here
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      Capacitor packages everything in{' '}
                      <code className="font-mono text-slate-800">{config.webDir}/</code> inside a
                      native Android WebView with offline PWA caching.
                    </p>
                    <p className="mt-4 font-mono text-[11px] text-slate-500">
                      {config.appId} · {tag}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-center bg-white py-2.5">
              <div className="h-1 w-24 rounded-full bg-slate-300" />
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Interactive Controls
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Test splash screen timing and offline fallback behavior using your configured theme.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={replaySplash}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Replay Splash Screen ({config.launchShowDuration}ms)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimulatedOffline((v) => !v);
                  setScreen('shell');
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {simulatedOffline ? (
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {simulatedOffline ? 'Restore Connection Preview' : 'Simulate Offline Mode'}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Included PWA &amp; Android Icons
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Valid PNG assets are generated in <code className="font-mono text-xs">public/</code>{' '}
              for both browser installability and Android maskable home-screen icons.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-4 text-center">
              <div className="flex flex-col items-center">
                <img
                  src="/pwa-192x192.png"
                  alt="192 by 192 standard app icon"
                  className="h-14 w-14 rounded-xl border border-slate-200"
                />
                <span className="mt-2 font-mono text-[11px] text-slate-600">192px any</span>
              </div>
              <div className="flex flex-col items-center">
                <img
                  src="/pwa-maskable-512x512.png"
                  alt="512 by 512 maskable Android icon"
                  className="h-14 w-14 rounded-full border border-slate-200"
                />
                <span className="mt-2 font-mono text-[11px] text-slate-600">512px maskable</span>
              </div>
              <div className="flex flex-col items-center">
                <img
                  src="/apple-touch-icon.png"
                  alt="180 by 180 iOS touch icon"
                  className="h-14 w-14 rounded-xl border border-slate-200"
                />
                <span className="mt-2 font-mono text-[11px] text-slate-600">180px iOS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
