/** Public controller details. No credentials or private settings belong here. */
export type BusinessProfile = {
  legalName: string | null;
  address: string | null;
  privacyEmail: string | null;
};

export type CompleteBusinessProfile = { legalName: string; address: string; privacyEmail: string };
export type BusinessProfileField = keyof BusinessProfile;

const DEFAULT_LEGAL_NAME = 'Gas minerali d.o.o.';
const PLACEHOLDER = /^(?:todo|tbd|tbc|n\/?a|none|null|undefined|unknown|placeholder|sample|example|test|demo|coming\s+soon|not\s+(?:set|provided|available)|required|replace\s*(?:me|this)|your\s+(?:company|name|address|email))$/i;
const ADDRESS_PLACEHOLDER = /\b(?:placeholder|example|dummy|sample|your\s+(?:address|street|city|postcode)|test\s+(?:address|street|road)|street\s+address|city\s+name|postal\s+code)\b/i;

function normalizedText(value: string | undefined, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim().replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ');
  if (!text || text.length > maxLength || /[<>\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(text) || PLACEHOLDER.test(text)) return null;
  return text;
}

function legalName(value: string | undefined): string | null {
  const name = normalizedText(value, 200);
  if (!name || name.length < 2 || !/\p{L}/u.test(name) || /\b(?:your\s+company|company\s+name|example\s+(?:company|ltd|limited)|sample\s+company)\b/i.test(name)) return null;
  return name;
}

function address(value: string | undefined): string | null {
  const result = normalizedText(value, 500);
  // This is a configuration sanity check, not verification of a registered
  // address. The business must supply its actual controller address.
  if (!result || result.length < 10 || !/\p{L}/u.test(result) || result.split(/\s+/).length < 2
    || ADDRESS_PLACEHOLDER.test(result) || /https?:\/\/|@/i.test(result)) return null;
  return result;
}

function privacyEmail(value: string | undefined): string | null {
  const email = normalizedText(value, 254);
  if (!email || /\s/.test(email)) return null;
  const parts = email.split('@');
  if (parts.length !== 2) return null;
  const [local, domainValue] = parts;
  const domain = domainValue.toLowerCase();
  if (!local || local.length > 64 || !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)
    || local.startsWith('.') || local.endsWith('.') || local.includes('..')
    || !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) return null;
  if (/(?:^|\.)(?:example|test|invalid|localhost|local)$/.test(domain)
    || /(?:^|\.)(?:example|yourcompany|yourdomain|company|domain)\.[^.]+$/.test(domain)
    || /^(?:test|example|placeholder|your[-_.]?email|email|name|demo)$/i.test(local)) return null;
  return `${local}@${domain}`;
}

/** Pure: safe to import into Node release checks without a Vite runtime. */
export function parseBusinessProfile(env: Record<string, string | undefined>): BusinessProfile {
  const suppliedName = env.VITE_COMPANY_LEGAL_NAME;
  return {
    legalName: legalName(suppliedName?.trim() ? suppliedName : DEFAULT_LEGAL_NAME),
    address: address(env.VITE_COMPANY_ADDRESS),
    privacyEmail: privacyEmail(env.VITE_PRIVACY_EMAIL),
  };
}

export function businessProfileIssues(profile: BusinessProfile): BusinessProfileField[] {
  const issues: BusinessProfileField[] = [];
  if (!legalName(profile.legalName ?? undefined)) issues.push('legalName');
  if (!address(profile.address ?? undefined)) issues.push('address');
  if (!privacyEmail(profile.privacyEmail ?? undefined)) issues.push('privacyEmail');
  return issues;
}

export function isBusinessProfileComplete(profile: BusinessProfile): profile is CompleteBusinessProfile {
  return businessProfileIssues(profile).length === 0;
}

/** Build-time public values only; parseBusinessProfile itself has no Vite dependency. */
export function getBusinessProfile(): BusinessProfile {
  return parseBusinessProfile({
    VITE_COMPANY_LEGAL_NAME: import.meta.env.VITE_COMPANY_LEGAL_NAME,
    VITE_COMPANY_ADDRESS: import.meta.env.VITE_COMPANY_ADDRESS,
    VITE_PRIVACY_EMAIL: import.meta.env.VITE_PRIVACY_EMAIL,
  });
}
