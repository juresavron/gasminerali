import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import InquiryForm from '../InquiryForm';
import { attachmentManifest, MAX_FILE_BYTES, validAttachments, type SelectedAttachment } from './model';

const photo = (): SelectedAttachment => ({ kind: 'material', file: new File(['image'], 'material.jpg', { type: 'image/jpeg' }) });
const tds = (): SelectedAttachment => ({ kind: 'tds', file: new File(['%PDF-1.4'], 'tds.pdf', { type: 'application/pdf' }) });
describe('optional seller attachments', () => {
  it('accepts photos, a PDF TDS, image TDS and an offer without attachments', () => {
    expect(validAttachments([])).toBe(true);
    expect(validAttachments([photo(), tds()])).toBe(true);
    expect(validAttachments([{ ...photo(), kind: 'tds' }])).toBe(true);
  });
  it('rejects executable/vector files, empty files, excessive counts and size', () => {
    expect(validAttachments([{ kind: 'material', file: tds().file }])).toBe(false);
    for (const type of ['image/svg+xml', 'text/html', 'application/octet-stream']) {
      expect(validAttachments([{ kind: 'tds', file: new File(['x'], 'bad.svg', { type }) }])).toBe(false);
    }
    expect(validAttachments(Array.from({ length: 5 }, photo))).toBe(false);
    expect(validAttachments([tds(), tds()])).toBe(false);
    expect(validAttachments([{ kind: 'material', file: new File([], 'empty.jpg', { type: 'image/jpeg' }) }])).toBe(false);
    const large = new File([new Uint8Array(MAX_FILE_BYTES + 1)], 'big.png', { type: 'image/png' });
    expect(validAttachments([{ kind: 'material', file: large }])).toBe(false);
  });
  it('fingerprints file contents so changed attachments receive a new submission identity', async () => {
    const manifest = await attachmentManifest([photo(), tds()]);
    expect(manifest[0]).toMatchObject({ kind: 'material', name: 'material.jpg', type: 'image/jpeg' });
    expect(manifest[0].sha256).toMatch(/^[a-f0-9]{64}$/);
    expect((await attachmentManifest([photo()]))[0]).toEqual(manifest[0]);
    expect((await attachmentManifest([{ kind: 'material', file: new File(['changed'], 'material.jpg', { type: 'image/jpeg' }) }]))[0].sha256).not.toEqual(manifest[0].sha256);
  });
  it.each(['sl','en','it','hu','hr','cs','sk','sr','de'])('exposes both optional upload controls only for sellers in %s', language => {
    const markup = (role: 'sell' | 'buy') => renderToStaticMarkup(createElement(InquiryForm, { role, language, onClose() {} }));
    expect(markup('sell')).toContain('name="materialPhotos"');
    expect(markup('sell')).toContain('name="technicalDataSheet"');
    expect(markup('buy')).not.toContain('type="file"');
  });
});
