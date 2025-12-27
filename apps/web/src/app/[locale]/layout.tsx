import { Inter } from 'next/font/google';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/provider/theme';
import Providers from '@/provider/progress';
import { Toaster } from '@/components/ui/sonner';
import '@/styles/globals.css';

const dmSans = localFont({
  src: [
    {
      path: '../../../fonts/dm-sans/DMSans-Regular.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-Italic.ttf',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-Medium.ttf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-MediumItalic.ttf',
      weight: '500',
      style: 'italic',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-SemiBold.ttf',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-SemiBoldItalic.ttf',
      weight: '600',
      style: 'italic',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../../../fonts/dm-sans/DMSans-BoldItalic.ttf',
      weight: '700',
      style: 'italic',
    },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
});

// const inter = Inter({
//   subsets: ["latin"],
//   variable: "--font-inter",
// });

export const metadata: Metadata = {
  title: {
    default: 'Doing - Modern Next.js Template',
    template: '%s | Doing',
  },
  description:
    'A modern Next.js template built with shadcn/ui, Tailwind & MDX. Open source - MIT License.',
  keywords: [
    'Next.js',
    'nextjs template',
    'nextjs theme',
    'nextjs starter',
    'shadcn template',
    'shadcn theme',
    'shadcn starter',
    'tailwind template',
    'tailwind theme',
    'tailwind starter',
    'mdx template',
    'mdx theme',
    'mdx starter',
  ],
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/favicon/favicon.ico', sizes: '32x32' },
      { url: '/favicon/favicon.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180' }],
    other: [{ rel: 'manifest', url: '/favicon/site.webmanifest' }],
  },
  openGraph: {
    title: 'Doing - Modern Next.js Template',
    description:
      'A modern Next.js template built with shadcn/ui, Tailwind & MDX. Open source - MIT License.',
    siteName: 'Doing',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Doing - Modern Next.js Template',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Doing - Modern Next.js Template',
    description:
      'A modern Next.js template built with shadcn/ui, Tailwind & MDX. Open source - MIT License.',
    images: ['/og-image.jpg'],
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script async crossOrigin="anonymous" src="https://tweakcn.com/live-preview.min.js" />
      </head>
      <body className={`${dmSans.variable} antialiased`}>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <Providers>
              <main className="">{children}</main>
              <Toaster />
            </Providers>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
