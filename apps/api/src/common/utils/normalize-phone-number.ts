import parsePhoneNumber from 'libphonenumber-js/max';

export function normalizePhoneNumber(value: string): string | null {
  const phone = parsePhoneNumber(value, {
    defaultCountry: 'RU',
    extract: false,
  });

  if (!phone || !phone.isValid() || phone.ext) {
    return null;
  }

  return phone.number;
}
