// Single source of truth for site-wide content and navigation.
// Edit copy here rather than inside components.

export const site = {
  name: 'UC DEVS',
  shortName: 'ucdevs',
  host: 'canberra',
  tagline: 'The developer society at the University of Canberra.',
  description:
    'UC DEVS brings together students who like to build things: workshops, hack nights, open-source projects and industry events.',
  // TODO: replace with real links once confirmed
  socials: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'Discord', href: '#' },
    { label: 'Instagram', href: '#' },
    { label: 'LinkedIn', href: '#' },
  ],
  joinUrl: '#', // TODO: UCU club sign-up link
} as const;

export type NavItem = { label: string; href: string; command: string };

// `command` is what users type in the navbar terminal: `cd <command>`
export const navItems: NavItem[] = [
  { label: 'about', href: '/about', command: 'about' },
  { label: 'events', href: '/events', command: 'events' },
  { label: 'projects', href: '/projects', command: 'projects' },
  { label: 'join', href: '/join', command: 'join' },
];

export type Pillar = { title: string; body: string; tag: string };

export const pillars: Pillar[] = [
  {
    tag: 'learn',
    title: 'Workshops',
    body: 'Hands-on sessions on the tools you actually use: Git, web frameworks, ML, Linux and more. Beginner-friendly, no prerequisites.',
  },
  {
    tag: 'build',
    title: 'Open source',
    body: 'Contribute to club-run repositories and real projects with code review from other students.',
  },
  {
    tag: 'connect',
    title: 'Industry & community',
    body: 'Hack nights, talks and networking with Canberra employers, from startups to the defence and public sectors.',
  },
];

export type ClubEvent = {
  id: string;
  title: string;
  date: string; // ISO date, e.g. 2026-10-20
  time?: string;
  location: string;
  description: string;
  link?: string;
};

// Shown when the backend is unreachable, so the page never renders empty.
export const fallbackEvents: ClubEvent[] = [
  {
    id: 'placeholder-1',
    title: 'Intro to Git & GitHub',
    date: '2026-10-21',
    time: '5:30 pm',
    location: 'TBC',
    description: 'Placeholder event. Start the backend to load events from the API.',
  },
  {
    id: 'placeholder-2',
    title: 'Hack Night',
    date: '2026-10-28',
    time: '6:00 pm',
    location: 'TBC',
    description: 'Placeholder event. Bring a laptop and an idea.',
  },
];
