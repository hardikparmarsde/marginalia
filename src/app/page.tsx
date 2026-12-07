import { Nav } from '@/components/landing/nav';
import { Hero } from '@/components/landing/hero';
import { Preview } from '@/components/landing/preview';
import { Features } from '@/components/landing/features';
import { Metrics } from '@/components/landing/metrics';
import { CaseStudy } from '@/components/landing/case-study';
import { FooterCTA } from '@/components/landing/footer-cta';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Nav />
      <Hero />
      <Preview />
      <Features />
      <Metrics />
      <CaseStudy />
      <FooterCTA />
    </main>
  );
}
