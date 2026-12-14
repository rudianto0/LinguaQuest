/**
 * Recovery code format: XXXX-XXXX-XXXX.
 * Alphabet excludes ambiguous characters 0/O and 1/I/L.
 */
export const RECOVERY_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const RECOVERY_GROUPS = 3;
export const RECOVERY_GROUP_LENGTH = 4;

export function generateRecoveryCode(): string {
  const groups: string[] = [];
  for (let g = 0; g < RECOVERY_GROUPS; g += 1) {
    let group = "";
    for (let i = 0; i < RECOVERY_GROUP_LENGTH; i += 1) {
      group += RECOVERY_ALPHABET[Math.floor(Math.random() * RECOVERY_ALPHABET.length)];
    }
    groups.push(group);
  }
  return groups.join("-");
}

/** Normalize user input: uppercase, keep only alphabet characters. */
export function normalizeRecoveryCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatRecoveryCode(input: string): string {
  const clean = normalizeRecoveryCode(input);
  return clean.match(/.{1,4}/g)?.join("-") ?? clean;
}
