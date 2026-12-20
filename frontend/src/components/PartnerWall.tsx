import Image from 'next/image';
import Link from 'next/link';
import type { Partner } from '@/lib/content/schema';

const TILE = {
  dark: 'bg-night-raised text-chalk',
  light: 'bg-chalk text-night',
  transparent: 'border border-chalk/25 text-chalk',
} as const;

const KIND = { club: 'Club', company: 'Company', university: 'University', community: 'Community' } as const;

/**
 * About → Collaborators. One tile per partner: the logo on its own background so it stays
 * readable on black (or the name as a wordmark until there's a logo), then who they are and
 * a link to the projects we've built together.
 */
export default function PartnerWall({ partners }: { partners: Partner[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
      {partners.map((p) => (
        <li key={p.slug} className="flex flex-col">
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className={`crop relative flex aspect-[16/9] items-center justify-center p-8 ${TILE[p.logoBackground]} hover:outline hover:outline-1 hover:outline-acid`}
          >
            {p.logo ? (
              <Image
                src={p.logo.src}
                alt={p.name}
                width={p.logo.width}
                height={p.logo.height}
                unoptimized={p.logo.src.endsWith('.svg')}
                className="max-h-full w-auto max-w-[75%] object-contain"
              />
            ) : (
              <span className="wide text-center text-4xl font-bold tracking-tight md:text-5xl">{p.name}</span>
            )}
          </a>
          <p className="micro mt-4 flex gap-3 text-graphite">
            <span>{KIND[p.kind]}</span>
            <a href={p.url} target="_blank" rel="noreferrer" className="text-chalk hover:bg-acid hover:text-void">
              {p.url.replace(/^https?:\/\/(www\.)?/, '')} ↗
            </a>
          </p>
          <h3 className="wide mt-2 text-xl font-bold tracking-tight">{p.name}</h3>
          <p className="mt-1 leading-relaxed text-chalk/80">{p.blurb}</p>
          {p.projectCount > 0 && (
            <Link
              href={`/projects?with=${p.slug}`}
              className="micro mt-3 w-fit text-chalk underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void"
            >
              {p.projectCount} {p.projectCount === 1 ? 'project' : 'projects'} together
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
