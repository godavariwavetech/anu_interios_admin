/** Input rules shared by the login, customer and employee forms. */

export const PHONE_DIGITS = 10;
export const NAME_MAX = 80;
export const ADDRESS_MAX = 250;
export const SCOPE_MAX = 120;
export const NOTE_MAX = 500;
export const PASSWORD_MIN = 4;
export const PASSWORD_MAX = 64;

/** Digits only, without a +91 / 0 prefix: "+91 98765-43210" -> "9876543210". */
export function phoneDigits(value: string | null | undefined): string {
  const digits = (value ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

/** What a phone field keeps of typed or pasted text. */
export function phoneInput(value: string): string {
  return phoneDigits(value).slice(0, PHONE_DIGITS);
}

export function phoneError(value: string): string | null {
  if (!value) return 'Enter the mobile number';
  if (value.length !== PHONE_DIGITS) return 'Mobile number must be 10 digits';
  if (!/^[6-9]/.test(value)) return 'Enter a valid mobile number (starts with 6, 7, 8 or 9)';
  return null;
}

/** Login only checks the length, so an account saved before these rules still works. */
export function loginNumberError(value: string): string | null {
  if (!value) return 'Enter your mobile number';
  return value.length === PHONE_DIGITS ? null : 'Mobile number must be 10 digits';
}

export function nameError(value: string): string | null {
  const name = value.trim();
  if (!name) return 'Enter the name';
  if (name.length < 2) return 'Name must be at least 2 characters';
  if (!/\p{L}/u.test(name)) return 'Name must contain letters';
  return null;
}

export function addressError(value: string): string | null {
  const address = value.trim();
  if (!address) return 'Enter the address';
  if (address.length < 5) return 'Enter the full address';
  return null;
}

export function newPasswordError(value: string): string | null {
  if (!value.trim()) return 'Enter a password';
  if (value !== value.trim()) return 'Password cannot start or end with a space';
  if (value.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters`;
  return null;
}

/** Matches a search box against name, address and phone number. */
export function matchesCustomer(
  customer: { name: string; area: string; phone: string },
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (customer.name.toLowerCase().includes(q) || customer.area.toLowerCase().includes(q)) return true;
  // Only text that looks like a phone number is compared with the number.
  if (!/^[\d\s+()-]+$/.test(q)) return false;
  const digits = phoneDigits(q);
  return digits.length > 0 && phoneDigits(customer.phone).includes(digits);
}
