'use client';
import { useTranslations } from 'next-intl';
import '@blocknote/shadcn/style.css';

import { SidebarInset } from '@/components/ui/sidebar';

const Page = () => {
  const t = useTranslations('workspace.wiki');

  return (
    <SidebarInset>
      <div className="h-full mx-auto flex items-center justify-center">
        <h1 className="text-4xl font-bold">{t('welcome')}</h1>
      </div>
    </SidebarInset>
  );
};

export default Page;
