import type { Metadata } from 'next';
import Image from 'next/image';
import JoinCta from '@/components/JoinCta';
import Logo from '@/components/Logo';
import { Barcode, Crosshair } from '@/components/Micro';
import PageHeader from '@/components/PageHeader';
import Pillars from '@/components/Pillars';
import SectionHeading from '@/components/SectionHeading';
import PartnerWall from '@/components/PartnerWall';
import { getPartners } from '@/lib/content/partners';
import members from '@/assets/members.webp';
import { about, aboutProfile, faqs, site, team } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About us',
  description: about.mission,
};

const discord = site.socials.find((s) => s.label === 'Discord');

export default function AboutPage() {
  const partners = getPartners();

  // Spec-sheet rows for the profile panel. Rows without a value are left out.
  const profile: { label: string; value: React.ReactNode }[] = [
    { label: 'Name', value: site.name },
    { label: 'Type', value: 'Student developer society' },
    { label: 'Campus', value: aboutProfile.location },
    ...(aboutProfile.members ? [{ label: 'Members', value: aboutProfile.members.toLocaleString('en-AU') }] : []),
    {
      label: 'GitHub',
      value: (
        <a href={aboutProfile.handleUrl} target="_blank" rel="noreferrer" className="underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void">
          {aboutProfile.handle}
        </a>
      ),
    },
    {
      label: 'Email',
      value: (
        <a href={`mailto:${aboutProfile.email}`} className="underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void">
          {aboutProfile.email}
        </a>
      ),
    },
    {
      label: 'Elsewhere',
      value: (
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {site.socials
            .filter((s) => s.label !== 'GitHub')
            .map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void">
                  {s.label}
                </a>
              </li>
            ))}
        </ul>
      ),
    },
  ];

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-14 md:px-10 md:pt-20">
        <PageHeader title="About us" path="about" intro={about.mission} />

        {/* The members photo, framed like a plate on a spec sheet. */}
        <figure>
          <div className="crop relative text-chalk/60">
            <Image
              src={members}
              alt={about.photoAlt}
              placeholder="blur"
              priority
              sizes="(min-width: 1280px) 1200px, 100vw"
              className="block h-auto w-full"
            />
          </div>
          <figcaption className="micro mt-4 grid gap-y-2 text-graphite md:grid-cols-12">
            <span className="flex items-center gap-2 md:col-span-6 md:col-start-4">
              <Crosshair className="h-3 w-3 text-chalk" />
              {about.photoCaption}
            </span>
            <span className="flex items-center gap-3 whitespace-nowrap md:col-span-3 md:justify-end">
              {site.coords}
              <Barcode value="members" className="text-chalk opacity-80" />
            </span>
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="what-heading" className="mx-auto max-w-7xl px-5 pt-24 md:px-10">
        <SectionHeading path="about/what-we-do" title="What we do" id="what-heading" />
        <Pillars />
      </section>

      <section aria-labelledby="profile-heading" className="mx-auto max-w-7xl px-5 pt-24 md:px-10">
        <SectionHeading path="about/profile" title="The club" id="profile-heading" />
        <div className="grid gap-y-10 md:grid-cols-12">
          <div className="md:col-span-3">
            <Logo size={192} alt={`${site.name} logo`} className="w-40 md:w-48" />
          </div>
          <dl className="border-t border-chalk/25 md:col-span-9">
            {profile.map((row) => (
              <div key={row.label} className="grid gap-y-1 border-b border-chalk/25 py-4 md:grid-cols-9 md:items-baseline">
                <dt className="micro text-graphite md:col-span-2">{row.label}</dt>
                <dd className="text-lg md:col-span-7">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {team.length > 0 && (
        <section aria-labelledby="team-heading" className="mx-auto max-w-7xl px-5 pt-24 md:px-10">
          <SectionHeading path="about/team" title="Committee" id="team-heading" />
          <ul className="grid border-t border-chalk/25 sm:grid-cols-2 md:grid-cols-4">
            {team.map((m) => (
              <li key={m.name} className="border-b border-chalk/25 py-6 sm:pr-6">
                <p className="micro text-graphite">{m.role}</p>
                <p className="wide mt-6 text-xl font-bold tracking-tight">
                  {m.href ? (
                    <a href={m.href} target="_blank" rel="noreferrer" className="hover:bg-acid hover:text-void">
                      {m.name}
                    </a>
                  ) : (
                    m.name
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {partners.length > 0 && (
        <section aria-labelledby="collab-heading" className="mx-auto max-w-7xl px-5 pt-24 md:px-10">
          <SectionHeading path="about/collaborators" title="Collaborators" id="collab-heading" />
          <PartnerWall partners={partners} />
        </section>
      )}

      <section aria-labelledby="faq-heading" className="mx-auto max-w-7xl px-5 pt-24 md:px-10">
        <SectionHeading path="about/faq" title="Questions" id="faq-heading" />
        <div className="grid md:grid-cols-12">
          <div className="border-t border-chalk/25 md:col-span-9 md:col-start-4">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-chalk/25">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="wide text-xl font-bold tracking-tight md:text-2xl">{f.q}</span>
                  <span aria-hidden="true" className="micro shrink-0 text-acid">
                    <span className="group-open:hidden">[+]</span>
                    <span className="hidden group-open:inline">[−]</span>
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-chalk/80">{f.a}</p>
              </details>
            ))}
            <p className="micro mt-6 text-graphite">
              Something else?{' '}
              {discord && (
                <a href={discord.href} target="_blank" rel="noreferrer" className="text-chalk underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void">
                  Ask on Discord
                </a>
              )}
            </p>
          </div>
        </div>
      </section>

      <JoinCta />
    </>
  );
}
