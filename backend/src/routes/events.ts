import { Router } from 'express';
import { readFile } from 'node:fs/promises';

export type ClubEvent = {
  id: string;
  title: string;
  date: string;
  time?: string;
  location: string;
  description: string;
  link?: string;
};

const router = Router();
const dataFile = new URL('../data/events.json', import.meta.url);

// TODO: swap the JSON file for a real source (database, Google Calendar, Facebook/Discord events)
router.get('/', async (_req, res) => {
  const events: ClubEvent[] = JSON.parse(await readFile(dataFile, 'utf8'));
  events.sort((a, b) => a.date.localeCompare(b.date));
  res.json({ events });
});

export default router;
