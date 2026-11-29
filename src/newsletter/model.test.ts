import { describe, expect, it } from 'vitest';
import { csvCell, isUnsubscribeToken } from './model';
import { getNewsletterCopy } from './copy';
import { trafficSource } from '../analytics/model';
describe('newsletter and reporting presentation', () => {
  it('has complete newsletter, consent and unsubscribe labels for all languages', () => {
    const keys=Object.keys(getNewsletterCopy('en'));
    for(const language of ['sl','en','it','hu','hr','cs','sk','sr','de']) {
      const text=getNewsletterCopy(language); expect(Object.keys(text)).toEqual(keys);
      for(const value of Object.values(text))expect(value.length).toBeGreaterThan(0);
    }
  });
  it('escapes CSV quotes and spreadsheet formulas', () => {
    expect(csvCell('a"b')).toBe('"a""b"');expect(csvCell('=SUM(1)')).toBe('"\'=SUM(1)"');expect(csvCell('buyer@example.invalid')).toBe('"buyer@example.invalid"');
    expect(isUnsubscribeToken('f'.repeat(64))).toBe(true);expect(isUnsubscribeToken('F'.repeat(64))).toBe(false);
  });
  it('reduces referrers to fixed categories without storing URLs', () => {
    expect(trafficSource('https://google.com/search?q=PET','pet.example')).toBe('search');
    expect(trafficSource('https://mail.google.com/mail/u/0','pet.example')).toBe('email');
    expect(trafficSource('https://pet.example/blog','pet.example')).toBe('internal');
    expect(trafficSource('https://google.com.attacker.invalid/','pet.example')).toBe('referral');
  });
});
