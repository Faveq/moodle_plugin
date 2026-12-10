import type { DomainFilterConfig } from './types';

export function normalizeDomainPattern(input: string): string {
  let cleaned = input.trim().toLowerCase();
  if (!cleaned) {
    return '';
  }

  // Strip protocol if user pasted a full URL
  cleaned = cleaned.replace(/^[a-z]+:\/\//, '');
  // Strip path, query, and hash
  cleaned = cleaned.split('/')[0].split('?')[0].split('#')[0];
  // Strip port if present
  cleaned = cleaned.replace(/:\d+$/, '');
  // Normalize leading wildcard (*.example.com -> example.com since suffix match handles both)
  if (cleaned.startsWith('*.')) {
    cleaned = cleaned.slice(2);
  }
  // Strip leading/trailing dots
  cleaned = cleaned.replace(/^\.+|\.+$/g, '');

  return cleaned;
}

export function parseDomainList(rawText: string): string[] {
  const seen = new Set<string>();
  for (const token of rawText.split(/[\n,;]+/)) {
    const normalized = normalizeDomainPattern(token);
    if (normalized) {
      seen.add(normalized);
    }
  }
  return Array.from(seen);
}

export function matchesDomainPattern(hostname: string, rawPattern: string): boolean {
  const host = normalizeDomainPattern(hostname);
  const pattern = normalizeDomainPattern(rawPattern);
  if (!host || !pattern) {
    return false;
  }
  return host === pattern || host.endsWith(`.${pattern}`);
}

export function isDomainAllowed(hostname: string, filter: DomainFilterConfig): boolean {
  if (filter.mode === 'all') {
    return true;
  }

  const patterns = filter.domains.map(normalizeDomainPattern).filter(Boolean);

  if (filter.mode === 'allowlist') {
    if (!hostname || patterns.length === 0) {
      return false;
    }
    return patterns.some((pattern) => matchesDomainPattern(hostname, pattern));
  }

  // blocklist
  if (!hostname || patterns.length === 0) {
    return true;
  }
  return !patterns.some((pattern) => matchesDomainPattern(hostname, pattern));
}
