import { afterEach, describe, expect, it, vi } from 'vitest';
import { acquireOverlayLock } from './overlay-lock';

function fixture(gutter = 0) {
  const style = () => {
    const values = new Map<string, { value: string; priority: string }>();
    return {
      getPropertyValue: (key: string) => values.get(key)?.value ?? '',
      getPropertyPriority: (key: string) => values.get(key)?.priority ?? '',
      setProperty: (key: string, value: string, priority = '') => { values.set(key, { value, priority }); },
      removeProperty: (key: string) => { values.delete(key); },
    };
  };
  const doc = { body: { style: style() }, documentElement: { style: style(), clientWidth: 1024 - gutter },
    defaultView: { innerWidth: 1024, getComputedStyle: () => ({ paddingRight: '12px' }) } };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('CSS', { supports: () => true });
  return doc;
}

afterEach(() => vi.unstubAllGlobals());

describe('shared overlay scroll ownership', () => {
  it('keeps the document locked when overlapping owners release out of order', () => {
    const doc = fixture(16);
    doc.body.style.setProperty('overflow-y', 'scroll', 'important');
    doc.documentElement.style.setProperty('overscroll-behavior-y', 'contain');
    doc.body.style.setProperty('padding-right', 'var(--existing-gutter)');
    const closeMenu = acquireOverlayLock();
    const closeDialog = acquireOverlayLock();
    expect(doc.body.style.getPropertyValue('padding-right')).toBe('28px');
    closeMenu();
    expect(doc.body.style.getPropertyValue('overflow-y')).toBe('clip');
    closeDialog();
    expect(doc.body.style.getPropertyValue('overflow-y')).toBe('scroll');
    expect(doc.body.style.getPropertyPriority('overflow-y')).toBe('important');
    expect(doc.documentElement.style.getPropertyValue('overscroll-behavior-y')).toBe('contain');
    expect(doc.body.style.getPropertyValue('padding-right')).toBe('var(--existing-gutter)');
    expect(doc.body.style.getPropertyValue('overflow-x')).toBe('');
  });

  it('makes repeated cleanup harmless and preserves unrelated style changes', () => {
    const doc = fixture();
    const releaseFirst = acquireOverlayLock();
    const releaseSecond = acquireOverlayLock();
    doc.body.style.setProperty('color', 'green');
    releaseFirst(); releaseFirst();
    expect(doc.documentElement.style.getPropertyValue('overflow-y')).toBe('hidden');
    releaseSecond(); releaseSecond();
    expect(doc.body.style.getPropertyValue('color')).toBe('green');
    expect(doc.body.style.getPropertyValue('overflow-y')).toBe('');
    expect(doc.body.style.getPropertyValue('padding-right')).toBe('');
  });

  it('isolates ownership to each document and reacquires after complete cleanup', () => {
    const first = fixture();
    const releaseFirst = acquireOverlayLock();
    const second = fixture();
    const releaseSecond = acquireOverlayLock();
    releaseFirst();
    expect(second.body.style.getPropertyValue('overflow-y')).toBe('clip');
    expect(first.body.style.getPropertyValue('overflow-y')).toBe('');
    releaseSecond();
    const releaseAgain = acquireOverlayLock();
    expect(second.body.style.getPropertyValue('overflow-y')).toBe('clip');
    releaseAgain();
    expect(second.body.style.getPropertyValue('overflow-y')).toBe('');
  });

  it('is safe during server rendering without a document', () => {
    vi.stubGlobal('document', undefined);
    expect(() => acquireOverlayLock()()).not.toThrow();
  });

  it('keeps root locking without creating a body scroll ancestor when clip is unsupported', () => {
    const doc = fixture();
    vi.stubGlobal('CSS', { supports: () => false });
    const release = acquireOverlayLock();
    expect(doc.documentElement.style.getPropertyValue('overflow-y')).toBe('hidden');
    expect(doc.body.style.getPropertyValue('overflow-y')).toBe('');
    release();
    expect(doc.documentElement.style.getPropertyValue('overflow-y')).toBe('');
  });
});
