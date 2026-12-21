import Link from 'next/link';
import { ActivityGrid, DashSection, ItemList, LanguageBars } from './fetch/Dash';
import Fetch, { FetchRows, fetchLink, type FetchRow } from './fetch/Fetch';
import type { FetchIconName } from './fetch/FetchIcon';
import { bestWeekStreak } from '@/lib/activity';
import { getPartners } from '@/lib/content/partners';
import { getProjects } from '@/lib/content/projects';
import { getClubActivity, type ClubActivity } from '@/lib/events-server';
import { getOrgDashboard, type OrgDashboard } from '@/lib/github';
import { aboutProfile, site } from '@/lib/site';

const SOCIAL_ICON: Record<string, FetchIconName> = { Discord: 'terminal', Instagram: 'eye', LinkedIn: 'users' };

/**
 * About → The club: the fetch readout plus the club dashboard underneath.
 * Event activity comes from the backend and the code numbers from the GitHub organisation;
 * each part is left out when its source can't be reached. Both are cached for hours.
 */
export default async function ClubPanel() {
  const [activity, org] = await Promise.all([getClubActivity(), getOrgDashboard(aboutProfile.handle)]);
  return <ClubFetch activity={activity} org={org} />;
}

/** The panel from data already loaded; with none, just the readout (the loading fallback). */
export function ClubFetch({ activity, org }: { activity?: ClubActivity | null; org?: OrgDashboard | null }) {
  const projects = getProjects().filter((p) => !p.draft);
  const partners = getPartners();

  const club: FetchRow[] = [
    { icon: 'home', key: 'Club', tone: 'magenta', value: site.name },
    { icon: 'users', key: 'Type', tone: 'blue', value: 'Student developer society' },
    { icon: 'pin', key: 'Campus', tone: 'orange', value: aboutProfile.location },
    ...(aboutProfile.members
      ? [{ icon: 'users' as const, key: 'Members', tone: 'green' as const, value: aboutProfile.members.toLocaleString('en-AU') }]
      : []),
    {
      icon: 'box',
      key: 'Projects',
      tone: 'yellow',
      value: (
        <Link href="/projects" className={fetchLink}>
          {projects.length} {projects.length === 1 ? 'project' : 'projects'}
        </Link>
      ),
    },
    ...(partners.length
      ? [
          {
            icon: 'handshake' as const,
            key: 'Partners',
            tone: 'cyan' as const,
            value: partners.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ', '}
                <Link href={`/projects?with=${p.slug}`} className={fetchLink}>
                  {p.name}
                </Link>
              </span>
            )),
          },
        ]
      : []),
  ];

  const user: FetchRow[] = [
    { icon: 'user', key: 'User', tone: 'white', value: <span className="text-ansi-pink">{`${site.shortName}@${site.host}`}</span> },
  ];

  const contact: FetchRow[] = [
    {
      icon: 'branch',
      key: 'GitHub',
      tone: 'green',
      value: (
        <a href={aboutProfile.handleUrl} target="_blank" rel="noreferrer" className={fetchLink}>
          {aboutProfile.handle}
        </a>
      ),
    },
    {
      icon: 'mail',
      key: 'Email',
      tone: 'yellow',
      value: (
        <a href={`mailto:${aboutProfile.email}`} className={`break-all ${fetchLink}`}>
          {aboutProfile.email}
        </a>
      ),
    },
    ...site.socials
      .filter((s) => s.label !== 'GitHub')
      .map((s) => ({
        icon: SOCIAL_ICON[s.label] ?? ('globe' as const),
        key: s.label,
        tone: 'blue' as const,
        value: (
          <a href={s.href} target="_blank" rel="noreferrer" className={`break-all ${fetchLink}`}>
            {s.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
          </a>
        ),
      })),
  ];

  const achievements: FetchRow[] = [
    ...(activity
      ? [
          { icon: 'calendar' as const, key: 'Events run', tone: 'green' as const, value: activity.total },
          {
            icon: 'pulse' as const,
            key: 'Best streak',
            tone: 'orange' as const,
            value: `${bestWeekStreak(activity.days)} ${bestWeekStreak(activity.days) === 1 ? 'week' : 'weeks'} in a row`,
          },
        ]
      : []),
    { icon: 'box', key: 'Shipped', tone: 'magenta', value: projects.filter((p) => p.status === 'complete').length },
    { icon: 'flag', key: 'Hackathons', tone: 'yellow', value: projects.filter((p) => p.kind === 'hackathon').length },
    { icon: 'handshake', key: 'Partners', tone: 'cyan', value: partners.length },
    ...(org ? [{ icon: 'star' as const, key: 'Stars', tone: 'yellow' as const, value: `${org.stars} across ${org.repos} repos` }] : []),
  ];

  return (
    <Fetch label={`${site.name} profile`} motto={site.tagline} blocks={[club, user, contact]}>
      {(activity || org) && (
        <div className="space-y-9">
          {activity && (
            <ActivityGrid
              counts={activity.days}
              asOf={activity.asOf}
              unit={['event', 'events']}
              heading={(n) => (
                <>
                  <span className="font-bold">{site.name}</span> <span className="text-graphite">-</span>{' '}
                  <span className="text-acid">{n}</span> {n === 1 ? 'event' : 'events'} in the last year
                </>
              )}
            />
          )}
          <div className="grid grid-cols-1 gap-9 @3xl:grid-cols-2">
            {org && (
              <DashSection title="Top languages">
                <LanguageBars languages={org.languages} />
              </DashSection>
            )}
            <DashSection title="Achievements">
              <FetchRows rows={achievements} />
            </DashSection>
            {org && (
              <DashSection title="Pull requests">
                <FetchRows rows={[{ icon: 'branch', key: 'Open', tone: 'blue', value: org.pulls.length }]} />
                <ItemList items={org.pulls} showRepo />
              </DashSection>
            )}
            {org && (
              <DashSection title="Issues">
                <FetchRows
                  rows={[
                    { icon: 'star', key: 'Good first', tone: 'green', value: org.goodFirst.length },
                    { icon: 'issue', key: 'Open', tone: 'orange', value: org.issues.length },
                  ]}
                />
                {/* New members start with good first issues; until some are labelled, show any open ones. */}
                <ItemList items={org.goodFirst.length ? org.goodFirst : org.issues} showRepo />
              </DashSection>
            )}
          </div>
        </div>
      )}
    </Fetch>
  );
}
