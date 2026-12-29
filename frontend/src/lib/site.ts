// Single source of truth for site-wide content and navigation.
// Edit copy here rather than inside components.

/** The site's public address, no trailing slash. Baked in at build time (SITE_URL on the server). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

/**
 * Which copy this build is: `prod`, `staging`, or `local` on laptops. Baked in at build time
 * (ENV_NAME on the server). Only `prod` lets search engines in, so a missing setting fails safe.
 */
export const siteEnv = process.env.NEXT_PUBLIC_SITE_ENV ?? 'local';
export const indexable = siteEnv === 'prod';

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
  // Membership sign-up: the club's memberships tab on Rubric.
  joinUrl: 'https://campus.hellorubric.com/?tab=memberships&s=10226',
} as const;

/** Club details shown in the About page's profile panel. */
export const aboutProfile = {
  handle: 'UC-Devs-Club',
  handleUrl: 'https://github.com/UC-Devs-Club',
  location: 'University of Canberra, Bruce ACT',
  email: 'uc.devs.society@gmail.com',
  /** Set to a number (e.g. 120) to show it in the profile panel. */
  members: undefined as number | undefined,
};

/** About page copy. */
export const about = {
  mission:
    "We're a student-run society for anyone at UC who wants to build software. We run hands-on workshops, hack nights and open-source projects, and we connect members with Canberra's tech community.",
  photoAlt:
    'A large group of UC DEVS members posing together outside Cooper Lodge at the University of Canberra, some kneeling at the front.',
  photoCaption: 'UC DEVS members outside Cooper Lodge, UC Bruce campus',
};

export type TeamMember = { name: string; role: string; href?: string };

/** Committee. The About page hides the section while this is empty. */
export const team: TeamMember[] = [
  // { name: 'Jane Citizen', role: 'President', href: 'https://github.com/janecitizen' },
];

export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
  {
    q: 'Do I need coding experience?',
    a: 'No. Workshops are beginner-friendly with no prerequisites.',
  },
  {
    q: 'How do I become a member?',
    a: 'Sign up through the UC DEVS membership page on Rubric, then join our Discord server to hear about events first.',
  },
  {
    q: 'Where do you announce events?',
    a: 'On our Discord server. Every event posted there shows up on the Events page of this site automatically.',
  },
  {
    q: 'Can I work on club projects?',
    a: 'Yes. Club repositories live on GitHub, and contributions from members get code review from other students.',
  },
  {
    q: 'How do I get in touch?',
    a: 'Message us on Discord or email uc.devs.society@gmail.com.',
  },
];

export type NavItem = { label: string; href: string; command: string };

// `command` is what users type in the navbar terminal: `cd <command>`
export const navItems: NavItem[] = [
  { label: 'About Us', href: '/about', command: 'about' },
  { label: 'Events', href: '/events', command: 'events' },
  { label: 'Projects', href: '/projects', command: 'projects' },
  { label: 'Join', href: '/join', command: 'join' },
];

export type JoinStep = { title: string; body: string; action: { label: string; href: string; external?: boolean } };

/** The Join page's steps, in order. */
export const joinSteps: JoinStep[] = [
  {
    title: 'Sign up on Rubric',
    body: 'Memberships run through Rubric, the platform UC clubs use. Choose the UC DEVS membership on our page and check out.',
    action: { label: 'Open Rubric', href: site.joinUrl, external: true },
  },
  {
    title: 'Join the Discord',
    body: 'Every event is announced there first, and it is the quickest way to reach the committee and other members.',
    action: { label: 'Join the Discord', href: site.socials.find((s) => s.label === 'Discord')!.href, external: true },
  },
  {
    title: 'Come to an event',
    body: 'Workshops are beginner-friendly with no prerequisites. Pick one from the events page and bring a laptop.',
    action: { label: 'See events', href: '/events' },
  },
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
