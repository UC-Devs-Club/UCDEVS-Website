// Single source of truth for site-wide content and navigation.
// Edit copy here rather than inside components.

export const site = {
  name: 'UC DEVS',
  shortName: 'devs',
  host: 'uc',
  tagline: 'The developer society at the University of Canberra.',
  description:
    'UC DEVS brings together students who like to build things: workshops, hack nights, open-source projects and industry events.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/UC-Devs-Club/' },
    { label: 'Discord', href: 'https://discord.gg/yK6carRByN' },
    { label: 'Instagram', href: 'https://www.instagram.com/uc_devs' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/uc-devs/' },
  ],
  // University of Canberra, Bruce campus. Used in micrographics.
  coords: '35.238°S 149.084°E',
  joinUrl: 'https://campus.hellorubric.com/?tab=memberships&s=10226', 
} as const;

export const aboutProfile: {
  avatar: string; // path under /public
  name: string;
  handle: string;
  handleUrl: string;
  bio: string;
  members?: string;
  location?: string;
  //website?: { label: string; href: string };
  email?: string;
} = {
  avatar: '/ucdevs-avatar.svg', // TODO: add club logo to /public and update path
  name: 'UC DEVS',
  handle: 'ucdevs', // 
  handleUrl: 'https://github.com/UC-Devs-Club', // 
  bio: 'The developer society at the University of Canberra.',
  members: undefined, // Add number of members 
  location: 'University of Canberra, Australia',
  email: 'uc.devs.society@gmail.com',
};


export type NavItem = { label: string; href: string; command: string };

// `command` is what users type in the navbar terminal: `cd <command>`
export const navItems: NavItem[] = [
  { label: 'About Us', href: '/about', command: 'about' },
  { label: 'Events', href: '/events', command: 'events' },
  { label: 'Projects', href: '/projects', command: 'projects' },
  { label: 'Join', href: '/join', command: 'join' },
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
  date: string; // ISO date, e.g. 2026-10-20, in Canberra time
  time?: string;
  startsAt?: string; // UTC ISO 8601 (Discord events)
  endsAt?: string;
  location: string;
  description: string;
  link?: string;
  image?: string; // banner path on the API, e.g. /media/events/<file>.webp — prefix with BACKEND_URL
  source?: 'discord' | 'manual';
};
// Keep in sync with backend/src/lib/events.ts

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
