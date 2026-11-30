import { describe, expect, it } from 'vitest';
import { businessProfileIssues, isBusinessProfileComplete, parseBusinessProfile } from './business';

// Clearly synthetic fixture. It is never saved as site/company configuration.
const fixture = { VITE_COMPANY_LEGAL_NAME: 'Fixture Polymer d.o.o.', VITE_COMPANY_ADDRESS: 'Trg preizkusa 7, 1000 Ljubljana', VITE_PRIVACY_EMAIL: 'privacy@fixture-polymers.eu' };

describe('public business profile launch requirements', () => {
  it('uses the confirmed company name but remains incomplete without address and privacy email', () => {
    const profile = parseBusinessProfile({});
    expect(profile).toEqual({ legalName: 'Gas minerali d.o.o.', address: null, privacyEmail: null });
    expect(isBusinessProfileComplete(profile)).toBe(false);
    expect(businessProfileIssues(profile)).toEqual(['address', 'privacyEmail']);
  });

  it('accepts a complete syntactically plausible profile and preserves address lines', () => {
    const profile = parseBusinessProfile({ ...fixture, VITE_COMPANY_ADDRESS: '  Trg preizkusa 7\r\n1000 Ljubljana  ', VITE_PRIVACY_EMAIL: ' privacy@FIXTURE-POLYMERS.eu ' });
    expect(isBusinessProfileComplete(profile)).toBe(true);
    expect(profile.address).toBe('Trg preizkusa 7\n1000 Ljubljana');
    expect(profile.privacyEmail).toBe('privacy@fixture-polymers.eu');
  });

  it.each(['TODO', 'Your company', 'Company name', '<legal name>', 'Example company'])('rejects placeholder legal name %s', name => {
    expect(isBusinessProfileComplete(parseBusinessProfile({ ...fixture, VITE_COMPANY_LEGAL_NAME: name }))).toBe(false);
  });

  it.each(['TBD', 'Your address', '123 Example Street, City', '<address>', 'http://company.eu/address', 'privacy@company.eu', 'Ljubljana'])('rejects missing or placeholder address %s', value => {
    expect(parseBusinessProfile({ ...fixture, VITE_COMPANY_ADDRESS: value }).address).toBeNull();
  });

  it.each(['privacy@example.com', 'privacy@example.eu', 'privacy@pet.example', 'privacy@site.invalid', 'test@fixture-polymers.eu', 'privacy@yourcompany.eu', 'privacy@localhost', 'privacy@@fixture-polymers.eu', 'a..b@fixture-polymers.eu', 'privacy@fixture-polymers.eu\nBcc:other@fixture-polymers.eu'])('rejects placeholder or malformed privacy email %s', email => {
    expect(parseBusinessProfile({ ...fixture, VITE_PRIVACY_EMAIL: email }).privacyEmail).toBeNull();
  });

  it('does not trust a hand-constructed profile that bypasses the parser', () => {
    expect(isBusinessProfileComplete({ legalName: 'TODO', address: 'Your address', privacyEmail: 'privacy@example.com' })).toBe(false);
  });
});
