import { parsePhoneNumberFromString } from 'libphonenumber-js';

/** Strip everything except digits. */
export const digitsOnly = (value) => String(value ?? '').replace(/\D/g, '');

// countries we expect customers from — national-format numbers (no country
// code) are checked against each of these; a number can legitimately parse
// in more than one, so we keep ALL interpretations rather than guessing
const DEFAULT_COUNTRIES = ['NG', 'US', 'GB', 'LK', 'IN', 'ID', 'ZA', 'KE', 'GH'];

/** Every E.164 interpretation of the input (international + per-country national). */
const parseVariants = (value) => {
  const str = String(value ?? '').trim();
  if (!str) return new Set();

  const results = new Set();
  const digits = digitsOnly(str);
  const intlInputs = digits ? [str, `+${digits}`] : [str];

  // unambiguous international input ("+234…", "00234…", bare "234…")
  for (const c of intlInputs) {
    const p = parsePhoneNumberFromString(c);
    if (p?.isValid()) results.add(p.number);
  }
  if (results.size) return results;

  // national format — collect every country that accepts it
  for (const country of DEFAULT_COUNTRIES) {
    for (const c of [str, digits]) {
      if (!c) continue;
      const p = parsePhoneNumberFromString(c, country);
      if (p?.isValid()) results.add(p.number);
    }
  }
  return results;
};

/**
 * Comparable keys fallback for numbers libphonenumber can't parse —
 * suffix matching still tolerates trunk-0 / country-code differences.
 */
const phoneKeys = (value) => {
  let d = digitsOnly(value).replace(/^00/, '');
  if (!d) return new Set();

  const keys = new Set([d, d.replace(/^0+/, '')]);
  if (d.length > 10) keys.add(d.slice(-10));
  if (d.length > 9) keys.add(d.slice(-9));
  return keys;
};

/**
 * Canonical stored form: E.164 when the input is unambiguously
 * international, otherwise digits only (matched later via parseVariants).
 */
export const normalizePhone = (value) => {
  const str = String(value ?? '').trim();
  if (!str) return undefined;

  const digits = digitsOnly(str);
  for (const c of digits ? [str, `+${digits}`] : [str]) {
    const p = parsePhoneNumberFromString(c);
    if (p?.isValid()) return p.number;
  }

  const d = digits.replace(/^00/, '');
  return d || undefined;
};

/** True when two phone inputs refer to the same number, regardless of country format. */
export const phonesMatch = (a, b) => {
  const va = parseVariants(a);
  const vb = parseVariants(b);

  if (va.size || vb.size) {
    // at least one side parsed — require an exact E.164 intersection
    for (const x of va) if (vb.has(x)) return true;
    return false;
  }

  // neither side parseable — fall back to digit-suffix comparison
  const ka = phoneKeys(a);
  const kb = phoneKeys(b);
  if (!ka.size || !kb.size) return false;
  for (const k of ka) if (kb.has(k)) return true;
  return false;
};
