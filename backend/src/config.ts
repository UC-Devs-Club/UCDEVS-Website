import path from 'node:path';

export type Config = {
  port: number;
  /** Origins allowed by CORS. */
  frontendOrigins: string[];
  /** Shared with the Discord bot. Null turns the sync endpoint off (503). */
  syncSecret: string | null;
  /** Writable directory for the event store and banner images. */
  dataDir: string;
  /** Hosts banner images may be downloaded from. */
  bannerHosts: string[];
  /** Largest banner download accepted, in bytes. */
  maxBannerBytes: number;
  /** Time zone used to turn event start times into display dates. */
  timeZone: string;
};

function list(value: string | undefined, fallback: string): string[] {
  return (value ?? fallback)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const secret = env.EVENTS_SYNC_SECRET?.trim() || null;
  if (secret && secret.length < 32) {
    throw new Error('EVENTS_SYNC_SECRET must be at least 32 characters (openssl rand -hex 32)');
  }

  return {
    port: Number(env.PORT ?? 9000),
    frontendOrigins: list(env.FRONTEND_ORIGIN, 'http://localhost:3000'),
    syncSecret: secret,
    dataDir: path.resolve(env.DATA_DIR ?? 'storage'),
    bannerHosts: list(env.BANNER_HOSTS, 'cdn.discordapp.com,media.discordapp.net'),
    maxBannerBytes: Number(env.MAX_BANNER_MB ?? 10) * 1024 * 1024,
    timeZone: env.EVENTS_TIME_ZONE ?? 'Australia/Canberra',
  };
}
