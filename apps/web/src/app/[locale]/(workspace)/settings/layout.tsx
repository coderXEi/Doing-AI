'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { User, Lock, Bell, Palette } from 'lucide-react';

interface SettingsNavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  href: string;
}

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('workspace.settings');
  const pathname = usePathname();

  const navItems: SettingsNavItem[] = [
    {
      key: 'profile',
      label: t('profile.title'),
      icon: <User size={18} />,
      href: '/settings/profile',
    },
    {
      key: 'account',
      label: t('account.title'),
      icon: <Lock size={18} />,
      href: '/settings/account',
    },
    // {
    //   key: 'notifications',
    //   label: t('notifications'),
    //   icon: <Bell size={18} />,
    //   href: '/settings/notifications',
    // },
    // {
    //   key: 'appearance',
    //   label: t('appearance'),
    //   icon: <Palette size={18} />,
    //   href: '/settings/appearance',
    // },
  ];

  return (
    <div className="flex flex-1 h-full overflow-hidden">
      {/* 左侧导航 */}
      <aside className="w-64 border-r border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
            {t('title')}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">{t('subtitle')}</p>
        </div>
        <nav className="flex-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  'hover:bg-neutral-200 dark:hover:bg-neutral-800',
                  isActive
                    ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                    : 'text-neutral-600 dark:text-neutral-400',
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* 右侧内容区域 */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto py-8 px-6">{children}</div>
      </main>
    </div>
  );
}
