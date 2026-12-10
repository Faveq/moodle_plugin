import { describe, expect, it } from 'vitest';
import {
  isDomainAllowed,
  matchesDomainPattern,
  normalizeDomainPattern,
  parseDomainList,
} from '../src/shared/domains';

describe('domain filtering utilities', () => {
  it('normalizes URLs, wildcards, and ports into clean host patterns', () => {
    expect(normalizeDomainPattern('https://enauczanie.pg.edu.pl/moodle/mod/quiz')).toBe(
      'enauczanie.pg.edu.pl',
    );
    expect(normalizeDomainPattern('*.pg.edu.pl:8443')).toBe('pg.edu.pl');
    expect(parseDomainList('enauczanie.pg.edu.pl\nhttps://testportal.pl/test, *.edu.pl')).toEqual([
      'enauczanie.pg.edu.pl',
      'testportal.pl',
      'edu.pl',
    ]);
  });

  it('matches exact hostnames and subdomains without false prefix matches', () => {
    expect(matchesDomainPattern('enauczanie.pg.edu.pl', 'pg.edu.pl')).toBe(true);
    expect(matchesDomainPattern('pg.edu.pl', 'pg.edu.pl')).toBe(true);
    expect(matchesDomainPattern('fake-pg.edu.pl', 'pg.edu.pl')).toBe(false);
  });

  it('evaluates all, allowlist, and blocklist modes accurately', () => {
    expect(isDomainAllowed('example.com', { mode: 'all', domains: [] })).toBe(true);

    expect(
      isDomainAllowed('enauczanie.pg.edu.pl', {
        mode: 'allowlist',
        domains: ['pg.edu.pl'],
      }),
    ).toBe(true);

    expect(
      isDomainAllowed('google.com', {
        mode: 'allowlist',
        domains: ['pg.edu.pl'],
      }),
    ).toBe(false);

    expect(
      isDomainAllowed('bank.pl', {
        mode: 'blocklist',
        domains: ['bank.pl'],
      }),
    ).toBe(false);
  });
});
