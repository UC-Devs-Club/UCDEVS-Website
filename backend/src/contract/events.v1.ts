/**
 * Contract v1: the update the Discord bot POSTs to /api/events/sync.
 *
 * This is the website's copy of the schema in the bot repo
 * (discord-bot/src/contract/events.v1.ts). Keep the two identical.
 * Adding optional fields keeps version 1. Changing or removing a field means version 2.
 */
import { z } from 'zod';

export const CONTRACT_VERSION = 1 as const;

export const contractEventV1 = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  /** UTC, ISO 8601 */
  startsAt: z.iso.datetime(),
  /** UTC, ISO 8601, or null when the event has no end time */
  endsAt: z.iso.datetime().nullable(),
  location: z.string(),
  status: z.enum(['scheduled', 'active']),
  imageUrl: z.url().nullable(),
  url: z.url(),
  updatedAt: z.iso.datetime(),
});

export const syncPayloadV1 = z.object({
  version: z.literal(CONTRACT_VERSION),
  source: z.literal('discord'),
  guildId: z.string().min(1),
  sentAt: z.iso.datetime(),
  /** The complete set of upcoming and current events. */
  events: z.array(contractEventV1),
});

export type ContractEventV1 = z.infer<typeof contractEventV1>;
export type SyncPayloadV1 = z.infer<typeof syncPayloadV1>;
