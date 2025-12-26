// import { Footer } from '@/components/blocks/footer';
import { Footer } from '@/components/home/footer';
import { Navbar } from '@/components/home/navbar';

// import { Navbar } from '@/components/blocks/navbar';
import { StyleGlideProvider } from '@/provider/styleglide';

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  return (
    <>
      <StyleGlideProvider />
      <Navbar />
      <main className="">{children}</main>
      <Footer />
    </>
  );
}
