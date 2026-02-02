'use client';
import { useTranslations } from 'next-intl';

const Page = () => {
  const t = useTranslations('workspace.wiki');

  return (
    <div className="h-full mx-auto flex items-center justify-center">
      <h1 className="text-4xl font-bold">{t('welcome')}</h1>
    </div>
  );
};

export default Page;
