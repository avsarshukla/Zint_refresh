export type BuildVariant = 'debug' | 'release';
export type ViewId = 'overview' | 'config' | 'files' | 'signing' | 'preview';

export interface ReleaseConfig {
  appName: string;
  appId: string;
  packageSlug: string;
  versionName: string;
  versionCode: number;
  webDir: string;
  androidScheme: 'https' | 'http';
  backgroundColor: string;
  launchShowDuration: number;
  allowMixedContent: boolean;
  defaultVariant: BuildVariant;
  releaseBranch: string;
  keyAlias: string;
  keystoreFile: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  optional?: boolean;
  command?: string;
}

export const DEFAULT_CONFIG: ReleaseConfig = {
  appName: 'APKForge',
  appId: 'io.apkforge.app',
  packageSlug: 'apkforge',
  versionName: '1.0.0',
  versionCode: 10000,
  webDir: 'dist',
  androidScheme: 'https',
  backgroundColor: '#0f172a',
  launchShowDuration: 1500,
  allowMixedContent: false,
  defaultVariant: 'debug',
  releaseBranch: 'main',
  keyAlias: 'appkey',
  keystoreFile: 'release.keystore',
};

export const INITIAL_CHECKLIST_STATE: Record<string, boolean> = {
  'repo-files': true,
  'push-github': false,
  'actions-perms': false,
  'signing-secrets': false,
  'push-tag': false,
  'download-apk': false,
};

export const GITHUB_SECRETS = [
  {
    name: 'ANDROID_KEYSTORE_BASE64',
    purpose: 'Single-line Base64-encoded contents of your .keystore file',
    requiredFor: 'Signed Release',
  },
  {
    name: 'ANDROID_KEYSTORE_PASSWORD',
    purpose: 'Password protecting the keystore archive',
    requiredFor: 'Signed Release',
  },
  {
    name: 'ANDROID_KEY_ALIAS',
    purpose: 'Key alias specified during keytool generation',
    requiredFor: 'Signed Release',
  },
  {
    name: 'ANDROID_KEY_PASSWORD',
    purpose: 'Private key password for signing the APK',
    requiredFor: 'Signed Release',
  },
] as const;
