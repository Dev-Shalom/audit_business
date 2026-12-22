export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function randomToken(bytes = 32): string {
  const array = new Uint8Array(bytes);
  crypto.getRandomValues(array);
  return Array.from(array)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export function normalizeNigerianWhatsapp(raw: string): string | null {
  const cleaned = raw.replace(/[\s().-]/g, '');
  let local10 = '';
  if (cleaned.startsWith('+234')) {
    local10 = cleaned.slice(4);
  } else if (cleaned.startsWith('234') && cleaned.length === 13) {
    local10 = cleaned.slice(3);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    local10 = cleaned.slice(1);
  } else if (/^[789][01]\d{8}$/.test(cleaned)) {
    local10 = cleaned;
  }
  if (!/^[789][01]\d{8}$/.test(local10)) {
    return null;
  }
  return `+234${local10}`;
}
