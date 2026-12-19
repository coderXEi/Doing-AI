import * as crypto from 'node:crypto';

const ENCRYPTION_PREFIX = 'enc:v1:';
const FALLBACK_SECRET = 'doing-ai-local-provider-key-vault-secret';

export const MASKED_API_KEY = '********';

function getKey(): Buffer {
  const secret = process.env.KEY_VAULT_SECRET || process.env.BETTER_AUTH_SECRET || FALLBACK_SECRET;
  return crypto.createHash('sha256').update(secret).digest();
}

export function isEncryptedSecret(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(ENCRYPTION_PREFIX);
}

export function encryptSecret(plainText: string): string {
  if (!plainText) return '';
  if (isEncryptedSecret(plainText)) return plainText;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `${ENCRYPTION_PREFIX}${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  if (!isEncryptedSecret(value)) return value;

  try {
    const payload = value.slice(ENCRYPTION_PREFIX.length);
    const [ivHex, tagHex, encryptedHex] = payload.split(':');
    if (!ivHex || !tagHex || !encryptedHex) return '';

    const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encryptedHex, 'hex')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}

export function maskSecret(value: unknown): string {
  return value ? MASKED_API_KEY : '';
}
