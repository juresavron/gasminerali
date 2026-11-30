import { describe, expect, it } from 'vitest';
import { isPublishedToday } from './model';

describe('offer publication date', () => {
  it('uses Ljubljana midnight, regardless of the viewer timezone', () => {
    expect(isPublishedToday('2026-11-30', new Date('2026-11-29T23:00:00Z'))).toBe(true);
    expect(isPublishedToday('2026-11-30', new Date('2026-11-30T22:59:59Z'))).toBe(true);
  });
  it('does not keep calling an old offer published today', () => {
    expect(isPublishedToday('2026-11-30', new Date('2026-11-30T23:00:00Z'))).toBe(false);
    expect(isPublishedToday('2026-11-30', new Date('2026-12-01T12:00:00Z'))).toBe(false);
  });
  it('handles summer time without a hard-coded UTC offset', () => {
    expect(isPublishedToday('2026-07-01', new Date('2026-06-30T22:00:00Z'))).toBe(true);
    expect(isPublishedToday('2026-07-01', new Date('2026-06-30T21:59:59Z'))).toBe(false);
  });
});
