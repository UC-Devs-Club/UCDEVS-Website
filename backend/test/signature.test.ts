import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { sign, verifySignature } from '../src/lib/signature.js';

const secret = 'x'.repeat(64);
const body = Buffer.from('{"hello":"world"}');
const now = 1_800_000_000;

describe('signature', () => {
  it('matches the bot: sha256= + HMAC over "<timestamp>.<body>"', () => {
    const expected = 'sha256=' + createHmac('sha256', secret).update(`${now}.${body}`).digest('hex');
    expect(sign(secret, now, body)).toBe(expected);
  });

  it('accepts a valid signature', () => {
    const r = verifySignature({ secret, timestamp: String(now), signature: sign(secret, now, body), rawBody: body, nowSeconds: now + 10 });
    expect(r).toBe('ok');
  });

  it('rejects missing headers', () => {
    expect(verifySignature({ secret, timestamp: undefined, signature: 'x', rawBody: body })).toBe('missing');
  });

  it('rejects timestamps more than 5 minutes off', () => {
    const sig = sign(secret, now, body);
    expect(verifySignature({ secret, timestamp: String(now), signature: sig, rawBody: body, nowSeconds: now + 301 })).toBe('stale');
    expect(verifySignature({ secret, timestamp: String(now), signature: sig, rawBody: body, nowSeconds: now - 301 })).toBe('stale');
    expect(verifySignature({ secret, timestamp: 'abc', signature: sig, rawBody: body, nowSeconds: now })).toBe('stale');
  });

  it('rejects a tampered body, wrong secret or malformed signature', () => {
    const sig = sign(secret, now, body);
    const opts = { secret, timestamp: String(now), nowSeconds: now };
    expect(verifySignature({ ...opts, signature: sig, rawBody: Buffer.from('{"hello":"wurld"}') })).toBe('bad-signature');
    expect(verifySignature({ ...opts, secret: 'y'.repeat(64), signature: sig, rawBody: body })).toBe('bad-signature');
    expect(verifySignature({ ...opts, signature: 'sha256=short', rawBody: body })).toBe('bad-signature');
  });
});
