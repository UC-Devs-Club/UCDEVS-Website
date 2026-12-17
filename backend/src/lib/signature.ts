import { createHmac, timingSafeEqual } from 'node:crypto';

// Express lower-cases header names.
export const TIMESTAMP_HEADER = 'x-ucdevs-timestamp';
export const SIGNATURE_HEADER = 'x-ucdevs-signature';

/** Requests whose timestamp is further than this from our clock are rejected (replay protection). */
export const MAX_SKEW_SECONDS = 5 * 60;

/** `sha256=<hex HMAC-SHA256(secret, `${timestamp}.${rawBody}`)>`, identical to the bot's sign(). */
export function sign(secret: string, timestamp: number | string, rawBody: Buffer | string): string {
  return 'sha256=' + createHmac('sha256', secret).update(`${timestamp}.`).update(rawBody).digest('hex');
}

export type VerifyResult = 'ok' | 'missing' | 'stale' | 'bad-signature';

export function verifySignature(opts: {
  secret: string;
  timestamp: string | undefined;
  signature: string | undefined;
  rawBody: Buffer;
  nowSeconds?: number;
}): VerifyResult {
  const { secret, timestamp, signature, rawBody } = opts;
  if (!timestamp || !signature) return 'missing';
  if (!/^\d{1,12}$/.test(timestamp)) return 'stale';

  const now = opts.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > MAX_SKEW_SECONDS) return 'stale';

  const expected = Buffer.from(sign(secret, timestamp, rawBody));
  const given = Buffer.from(signature);
  // timingSafeEqual throws on length mismatch, so check that first.
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return 'bad-signature';
  return 'ok';
}
