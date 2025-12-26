import { CTA } from '@/components/home/cta';
import { Features } from '@/components/home/features';
import { Footer } from '@/components/home/footer';
import { Hero } from '@/components/home/hero';
import { Pricing } from '@/components/home/pricing';
import Image from 'next/image';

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
