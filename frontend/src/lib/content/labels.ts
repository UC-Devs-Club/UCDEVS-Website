/**
 * Project kinds and statuses with their display labels. Kept free of zod so client
 * components (the filter bar) can import it without shipping the schema library.
 */
export const PROJECT_KINDS = ['club-project', 'hackathon', 'hack-night', 'workshop', 'member-project'] as const;
export const PROJECT_STATUSES = ['active', 'complete', 'archived'] as const;

export type ProjectKind = (typeof PROJECT_KINDS)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const KIND_LABELS: Record<ProjectKind, string> = {
  'club-project': 'Club project',
  hackathon: 'Hackathon',
  'hack-night': 'Hack night',
  workshop: 'Workshop',
  'member-project': 'Member project',
};

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'Active',
  complete: 'Complete',
  archived: 'Archived',
};
