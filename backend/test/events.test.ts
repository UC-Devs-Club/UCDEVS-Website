import { describe, expect, it } from 'vitest';
import { applyOverrides, sortEvents, toClubEvent, type ClubEvent } from '../src/lib/events.js';
import type { StoredDiscordEvent } from '../src/lib/store.js';

const base: StoredDiscordEvent = {
  id: '111',
  title: 'Hack Night',
  description: 'Pizza.',
  // 07:30 UTC on 24 Feb = 6:30 pm in Canberra (AEDT, UTC+11)
  startsAt: '2027-02-24T07:30:00.000Z',
  endsAt: null,
  location: 'Building 11',
  status: 'scheduled',
  imageUrl: null,
  url: 'https://discord.com/events/1/111',
  updatedAt: '2027-02-01T00:00:00.000Z',
};

describe('toClubEvent', () => {
  it('converts the start time to the club time zone', () => {
    const e = toClubEvent(base, 'Australia/Canberra');
    expect(e).toMatchObject({ date: '2027-02-24', time: '6:30 pm', link: base.url, source: 'discord' });
    expect(e.image).toBeUndefined();
    expect(e.endsAt).toBeUndefined();
  });

  it('rolls the date over when Canberra is already on the next day', () => {
    // 14:00 UTC = 1:00 am next day in Canberra
    const e = toClubEvent({ ...base, startsAt: '2027-02-24T14:00:00.000Z' }, 'Australia/Canberra');
    expect(e.date).toBe('2027-02-25');
    expect(e.time).toBe('1:00 am');
  });

  it('points image at the saved banner', () => {
    const e = toClubEvent({ ...base, banner: { file: '111-abc.webp', sourceUrl: 'https://cdn.discordapp.com/x.png' } }, 'Australia/Canberra');
    expect(e.image).toBe('/media/events/111-abc.webp');
  });
});

describe('applyOverrides', () => {
  const events: ClubEvent[] = [
    { id: 'a', title: 'A', date: '2027-01-01', location: 'TBC', description: '' },
    { id: 'b', title: 'B', date: '2027-01-02', location: 'TBC', description: '' },
  ];

  it('changes fields and hides events', () => {
    const out = applyOverrides(events, { a: { location: 'Room 1', id: 'ignored' } as never, b: { hidden: true } });
    expect(out).toEqual([{ ...events[0], location: 'Room 1' }]);
  });
});

describe('sortEvents', () => {
  it('sorts by start time, falling back to date', () => {
    const out = sortEvents([
      { id: 'late', title: '', date: '2027-03-01', location: '', description: '' },
      { id: 'early', title: '', date: '2027-02-24', startsAt: '2027-02-24T07:30:00.000Z', location: '', description: '' },
    ]);
    expect(out.map((e) => e.id)).toEqual(['early', 'late']);
  });
});
