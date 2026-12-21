import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import PageHeader from '@/components/PageHeader';
import SectionHeading from '@/components/SectionHeading';
import TermButton from '@/components/TermButton';
import { getOrgDashboard, type GhItem } from '@/lib/github';
import { aboutProfile, joinSteps, site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Join us',
  description: `Become a member of ${site.name}: sign up on Rubric, join the Discord and come to an event.`,
};

const discord = site.socials.find((s) => s.label === 'Discord')!;
const link = 'underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void';

export default function JoinPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
      <PageHeader
        title="Join us"
        path="join"
        intro="Membership is open to anyone at UC: any degree, any year, any skill level. If you want to write code, learn something new or meet people who do, you belong here."
      />
      <div className="-mt-4 mb-24 flex flex-wrap gap-3 md:ml-[25%]">
        <TermButton href={site.joinUrl} external glyph="↗">
          Become a member
        </TermButton>
        <TermButton href={discord.href} variant="secondary" external glyph="↗">
          Join the Discord
        </TermButton>
      </div>

      <section aria-labelledby="steps-heading">
        <SectionHeading path="join/steps" title="How to join" id="steps-heading" />
        <div className="grid md:grid-cols-12">
          <ol className="border-t border-chalk/25 md:col-span-9 md:col-start-4">
            {joinSteps.map((step, i) => (
              <li
                key={step.title}
                className="grid grid-cols-[3.5rem_1fr] gap-x-5 gap-y-4 border-b border-chalk/25 py-7 md:grid-cols-9 md:items-baseline md:gap-x-6"
              >
                <span aria-hidden="true" className="display text-5xl tabular-nums text-acid md:col-span-1 md:text-6xl">
                  {i + 1}
                </span>
                <div className="md:col-span-5">
                  <h3 className="wide text-2xl font-bold tracking-tight md:text-3xl">{step.title}</h3>
                  <p className="mt-3 max-w-xl leading-relaxed text-chalk/80">{step.body}</p>
                </div>
                <div className="col-start-2 md:col-span-3 md:col-start-auto md:justify-self-end">
                  <TermButton
                    href={step.action.href}
                    variant={i === 0 ? 'primary' : 'secondary'}
                    external={step.action.external}
                    glyph={step.action.external ? '↗' : '→'}
                  >
                    {step.action.label}
                  </TermButton>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="code-heading" className="pt-24">
        <SectionHeading path="join/code" title="Write code with us" id="code-heading" />
        <div className="grid gap-y-8 md:grid-cols-12">
          <div className="md:col-span-5 md:col-start-4">
            <p className="text-xl leading-snug">
              Club repositories are open on GitHub. Pick an issue, open a pull request and get code review from other students.
            </p>
            <p className="mt-4 leading-relaxed text-chalk/80">
              See what members have built on the{' '}
              <Link href="/projects" className={link}>
                projects page
              </Link>
              .
            </p>
            <div className="mt-8">
              <TermButton href={aboutProfile.handleUrl} variant="secondary" external glyph="↗">
                {aboutProfile.handle} on GitHub
              </TermButton>
            </div>
          </div>
          <div className="md:col-span-4">
            <Suspense fallback={null}>
              <OpenIssues />
            </Suspense>
          </div>
        </div>
      </section>

      <section aria-labelledby="partner-heading" className="pt-24">
        <SectionHeading path="join/partner" title="Work with us" id="partner-heading" />
        <div className="grid md:grid-cols-12">
          <div className="md:col-span-6 md:col-start-4">
            <p className="text-xl leading-snug">
              For companies, other clubs and teams at UC: sponsor an event, run a workshop with us, or build something together.
            </p>
            <p className="mt-4 leading-relaxed text-chalk/80">
              We entered Terrible Ideas 2026 as one team with UC ROBO. See{' '}
              <Link href="/about#collab-heading" className={link}>
                who we&apos;ve worked with
              </Link>
              .
            </p>
            <div className="mt-8">
              <TermButton
                href={`mailto:${aboutProfile.email}?subject=${encodeURIComponent(`Working with ${site.name}`)}`}
                variant="secondary"
                glyph="@"
              >
                Email {aboutProfile.email}
              </TermButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Up to three open issues from the club's GitHub organisation, "good first issue"s first.
 * Uses the same cached data as the About dashboard; hidden if GitHub can't be reached or nothing is open.
 */
async function OpenIssues() {
  const org = await getOrgDashboard(aboutProfile.handle);
  const issues: GhItem[] = org ? (org.goodFirst.length ? org.goodFirst : org.issues).slice(0, 3) : [];
  if (!issues.length) return null;
  return (
    <div className="border border-void-line bg-void p-5 font-mono text-xs leading-relaxed">
      <p className="text-phos-dim">{org!.goodFirst.length ? 'good first issues' : 'open issues'}</p>
      <ul className="mt-3 space-y-3">
        {issues.map((issue) => (
          <li key={issue.url}>
            <a href={issue.url} target="_blank" rel="noreferrer" className="group block">
              <span className="text-phos-dim">
                {issue.repo.split('/')[1]}#{issue.number}
              </span>
              <span className="block text-phos group-hover:bg-acid group-hover:text-void">{issue.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
