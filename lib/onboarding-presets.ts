export const ONBOARDING_PRESETS = {
  'e-residency': { label: 'Estonia (OÜ)', ledger: 'SmartAccounts', country: 'EE', connector: 'smartaccounts' },
  germany: { label: 'Germany', ledger: 'Lexoffice / DATEV', country: 'DE', connector: 'datev' },
  uk: { label: 'United Kingdom (Ltd)', ledger: 'Xero', country: 'GB', connector: 'xero' },
  'cross-border': { label: 'Cross-Border EU', ledger: 'Multi-Currency', country: '', connector: 'manual-upload' }
} as const;

export type OnboardingPresetKey = keyof typeof ONBOARDING_PRESETS;

export function resolveOnboardingPreset(service: string, value: unknown): OnboardingPresetKey | undefined {
  return service === 'balance-books' && typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(ONBOARDING_PRESETS, value) ? value as OnboardingPresetKey : undefined;
}

export function onboardingStorageKey(service: string, key?: OnboardingPresetKey) {
  return `fincloseDeployment:${service}${key ? ':' + key : ''}`;
}

export function onboardingHref(key: OnboardingPresetKey) {
  return `/start/balance-books?preset=${key}`;
}
