import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import InquiryForm, { type InquiryMaterial, type InquiryRole } from './InquiryForm';

const languages = ['sl', 'en', 'it', 'hu', 'hr', 'cs', 'sk', 'sr', 'de'];

function materialOptions(role: InquiryRole, language: string, initialMaterial: InquiryMaterial) {
  const html = renderToStaticMarkup(createElement(InquiryForm, {
    role,
    language,
    initialMaterial,
    onClose: () => {},
  }));
  const select = html.match(/<select\b(?=[^>]*\bname="material")[^>]*>([\s\S]*?)<\/select>/)?.[1];
  if (!select) throw new Error('The material selector is missing');
  return [...select.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map(([, attributes, label]) => ({
    value: attributes.match(/\bvalue="([^"]*)"/)?.[1],
    selected: /\bselected(?:=|\s|$)/.test(attributes),
    label,
  }));
}

describe('intact preforms are purchased from suppliers only', () => {
  it.each(languages)('offers and prefills intact preforms for suppliers in %s', language => {
    const options = materialOptions('sell', language, 'preforms');
    expect(options.map(option => option.value)).toEqual(['', 'flakes', 'regrind', 'preforms']);
    expect(options.filter(option => option.selected).map(option => option.value)).toEqual(['preforms']);
    expect(options.find(option => option.value === 'preforms')?.label.length).toBeGreaterThan(0);
  });

  it.each(languages)('resets a forced buyer preforms preselection in %s', language => {
    const options = materialOptions('buy', language, 'preforms');
    expect(options.map(option => option.value)).toEqual(['', 'flakes', 'regrind']);
    expect(options.filter(option => option.selected).map(option => option.value)).toEqual(['']);
  });

  it.each(['flakes', 'regrind'] as const)('retains a valid %s buyer preselection', material => {
    expect(materialOptions('buy', 'en', material).filter(option => option.selected).map(option => option.value)).toEqual([material]);
  });
});
