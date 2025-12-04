import { Footer } from "@/components/blocks/footer";
import { Navbar } from "@/components/blocks/navbar";
import { StyleGlideProvider } from "@/components/styleglide-provider";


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
