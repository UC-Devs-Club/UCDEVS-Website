import Hero from '@/components/Hero';
import AboutBrief from '@/components/AboutBrief';
import EventsBrief from '@/components/EventsBrief';
import JoinCta from '@/components/JoinCta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutBrief />
      <EventsBrief />
      <JoinCta />
    </>
  );
}
