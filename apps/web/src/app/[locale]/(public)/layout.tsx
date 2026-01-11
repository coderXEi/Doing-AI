import { Footer } from './_layout/footer';
import { Navbar } from './_layout/navbar';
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
