import React, { useState } from 'react';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { GITHUB_SECRETS, type ReleaseConfig } from '../types/release';
import { generateBase64Command, generateKeytoolCommand } from '../lib/generators';

interface SigningViewProps {
  config: ReleaseConfig;
  onChange: (next: ReleaseConfig) => void;
  onNotify: (message: string) => void;
}

type OSPlatform = 'linux' | 'macos' | 'windows';

export const SigningView: React.FC<SigningViewProps> = ({ config, onChange, onNotify }) => {
  const [os, setOs] = useState<OSPlatform>('linux');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const keytoolCmd = generateKeytoolCommand(config);
  const base64Cmd = generateBase64Command(config, os);

  const copy = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      onNotify(`Copied ${label}`);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onNotify('Clipboard unavailable — select and copy manually.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          APK Signing &amp; GitHub Secrets
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Your workflow builds a ready-to-install debug APK with zero secrets configured. Add the
          four repository secrets below whenever you want signed release APKs instead.
        </p>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Debug APK (Default)
            </h2>
            <p className="mt-1 text-xs text-slate-500">Zero secrets required · Direct sideload</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>Works immediately on your very first GitHub tag push.</li>
              <li>Signed automatically with a temporary runner debug key.</li>
              <li>Great for internal testing, previews, and direct downloads.</li>
            </ul>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Signed Release APK (Optional)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              4 GitHub Actions secrets · Consistent app signature
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>Allows seamless in-place updates on user devices over time.</li>
              <li>Required if you later submit to Google Play or public stores.</li>
              <li>Keystore is decoded into temp runner storage and deleted after build.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          1. Generate your keystore locally
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Customize the filenames below to update the commands. Keep the keystore file out of git.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sig-keystore" className="block text-xs font-medium text-slate-700">
              Keystore Filename
            </label>
            <input
              id="sig-keystore"
              type="text"
              value={config.keystoreFile}
              onChange={(e) => onChange({ ...config, keystoreFile: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </div>
          <div>
            <label htmlFor="sig-alias" className="block text-xs font-medium text-slate-700">
              Key Alias
            </label>
            <input
              id="sig-alias"
              type="text"
              value={config.keyAlias}
              onChange={(e) => onChange({ ...config, keyAlias: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-lg bg-slate-950 px-4 py-3">
          <code className="overflow-x-auto font-mono text-xs text-slate-100 whitespace-nowrap">
            {keytoolCmd}
          </code>
          <button
            type="button"
            onClick={() => copy('keytool', keytoolCmd, 'keytool command')}
            className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {copiedKey === 'keytool' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedKey === 'keytool' ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">
            2. Encode keystore to single-line Base64
          </h3>
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {([
              ['linux', 'Linux'],
              ['macos', 'macOS'],
              ['windows', 'Windows'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOs(key)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  os === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-slate-950 px-4 py-3">
          <code className="overflow-x-auto font-mono text-xs text-sky-300 whitespace-nowrap">
            {base64Cmd}
          </code>
          <button
            type="button"
            onClick={() => copy('base64', base64Cmd, 'base64 command')}
            className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {copiedKey === 'base64' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedKey === 'base64' ? 'Copied' : 'Copy'}
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            3. Add these GitHub repository secrets
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Path: Settings → Secrets and variables → Actions → New repository secret
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="px-6 py-3">Secret Name</th>
                <th className="px-6 py-3">Expected Value</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {GITHUB_SECRETS.map((secret) => (
                <tr key={secret.name} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {secret.name}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">
                    {secret.name === 'ANDROID_KEY_ALIAS'
                      ? `${secret.purpose} (currently "${config.keyAlias}")`
                      : secret.purpose}
                  </td>
                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => copy(secret.name, secret.name, secret.name)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 transition-colors hover:text-sky-900"
                    >
                      {copiedKey === secret.name ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copiedKey === secret.name ? 'Copied' : 'Copy name'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
