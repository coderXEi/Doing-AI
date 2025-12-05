import React from 'react';
import { useTranslations } from 'next-intl';

import { Facebook, Linkedin, Twitter } from 'lucide-react';

import { Link } from '@/i18n/routing';

// import { ContactForm } from '@/components/blocks/contact-form';
import { DashedLine } from '@/components/dashed-line';

export default function Contact() {
  const t = useTranslations('contact');

  const contactInfo = [
    {
      title: t('info.corporateOffice'),
      content: (
        <p className="text-muted-foreground mt-3">
          {t('info.address')
            .split('\n')
            .map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i === 0 && <br />}
              </React.Fragment>
            ))}
        </p>
      ),
    },
    {
      title: t('info.emailUs'),
      content: (
        <div className="mt-3">
          <div>
            <p className="">{t('info.careers')}</p>
            <Link
              href={`mailto:${t('info.careersEmail')}`}
              className="text-muted-foreground hover:text-foreground"
            >
              {t('info.careersEmail')}
            </Link>
          </div>
          <div className="mt-1">
            <p className="">{t('info.press')}</p>
            <Link
              href={`mailto:${t('info.pressEmail')}`}
              className="text-muted-foreground hover:text-foreground"
            >
              {t('info.pressEmail')}
            </Link>
          </div>
        </div>
      ),
    },
    {
      title: t('info.followUs'),
      content: (
        <div className="mt-3 flex gap-6 lg:gap-10">
          <Link href="#" className="text-muted-foreground hover:text-foreground">
            <Facebook className="size-5" />
          </Link>
          <Link href="https://x.com" className="text-muted-foreground hover:text-foreground">
            <Twitter className="size-5" />
          </Link>
          <Link href="#" className="text-muted-foreground hover:text-foreground">
            <Linkedin className="size-5" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <section className="py-28 lg:py-32 lg:pt-44">
      <div className="container max-w-2xl">
        <h1 className="text-center text-2xl font-semibold tracking-tight md:text-4xl lg:text-5xl">
          {t('title')}
        </h1>
        <p className="text-muted-foreground mt-4 text-center leading-snug font-medium lg:mx-auto">
          {t('subtitle')}
        </p>

        <div className="mt-10 flex justify-between gap-8 max-sm:flex-col md:mt-14 lg:mt-20 lg:gap-12">
          {contactInfo.map((info, index) => (
            <div key={index}>
              <h2 className="font-medium">{info.title}</h2>
              {info.content}
            </div>
          ))}
        </div>

        <DashedLine className="my-12" />

        {/* Inquiry Form */}
        <div className="mx-auto">
          <h2 className="mb-4 text-lg font-semibold">{t('form.inquiries')}</h2>
          {/* <ContactForm /> */}
        </div>
      </div>
    </section>
  );
}
