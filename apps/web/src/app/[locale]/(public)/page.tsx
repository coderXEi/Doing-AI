import { CTA } from './_components/cta';
import { Features } from './_components/features';
import { Hero } from './_components/hero';
import { Pricing } from './_components/pricing';

export default function Home() {
  return (
    <main className="">
      <Hero />
      <Features />
      <Pricing />
      <CTA />
    </main>
  );
}
