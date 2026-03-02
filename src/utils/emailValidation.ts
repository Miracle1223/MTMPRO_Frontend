// src/utils/emailValidation.ts
import freeEmailDomains from 'free-email-domains';

// Convert the imported array into a Set for fast lookups.
// This runs once when the file is imported.
const FREE_EMAIL_DOMAINS = new Set(freeEmailDomains);

/**
 * Validates if an email is likely a business domain.
 * @param email The email string to check
 * @returns boolean True if it's a business email, false if free/invalid
 */
export const isBusinessEmail = (email: string): boolean => {
  if (!email || !email.includes('@')) return false;

  const parts = email.toLowerCase().split('@');
  if (parts.length !== 2) return false;

  const domain = parts[1];

  // 1. Quick check against the Set for an exact match
  if (FREE_EMAIL_DOMAINS.has(domain)) return false;

  // 2. Catch subdomains of free providers (e.g., mail.gmail.com)
  const isSubdomainOfFree = freeEmailDomains.some((freeDomain) =>
    domain.endsWith('.' + freeDomain)
  );

  return !isSubdomainOfFree;
};
