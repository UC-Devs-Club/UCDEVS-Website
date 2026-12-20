import Hero from '@/components/Hero';
import AboutBrief from '@/components/AboutBrief';
import EventsBrief from '@/components/EventsBrief';
import FeaturedProjectBrief from '@/components/FeaturedProjectBrief';
import JoinCta from '@/components/JoinCta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutBrief />
      <EventsBrief />
      <FeaturedProjectBrief />
      <JoinCta />
    </>
  );
}
