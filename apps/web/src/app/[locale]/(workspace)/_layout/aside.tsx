'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { usePathname } from 'next/navigation';
import { useRouter } from '@bprogress/next/app';
import { useUser } from '@/provider/workspace';
import { createStyles } from 'antd-style';

import { Menu } from 'antd';
import { LayoutDashboard, Settings, Book, Store, FolderPen, MessageSquare } from 'lucide-react';

export const LogoIcon = () => {
  return (
    <Link
      href="/"
      className="font-normal flex space-x-2 items-center text-sm mb-2 text-black relative z-20"
    >
      <Image src="/logo.png" alt="logo" width={28} height={28} className="dark:invert" />
    </Link>
  );
};

type MenuItem = Required<any>['items'][number];

const useStyles = createStyles(() => {
  return {
    avatar: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      width: '40px',
      height: '40px',
      position: 'relative',
      boxSizing: 'border-box',
      background: 'transparent',
      boxShadow: '0 0 0 0 #222222',
      transition: 'box-shadow 200ms ease-out',
      '&:hover': {
        boxShadow: '0 0 0 2px #222222',
        '&::before': {
          transform: 'skewX(-45deg) translateX(400%)',
          transition: 'transform 200ms ease-out',
        },
      },
      '&::before': {
        content: '""',
        position: 'absolute',
        width: '25%',
        height: '100%',
        background: 'rgba(255, 255, 255, 0.5)',
        overflow: 'hidden',
        boxSizing: 'border-box',
        transform: 'skewX(-45deg) translateX(-400%)',
        transition: 'transform 200ms ease-out',
      },
    },
  };
});

export const Aside = () => {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('workspace.sidebar');
  const { styles } = useStyles();

  const links: MenuItem[] = [
    {
      label: t('dashboard'),
      key: '/dashboard',
      icon: <LayoutDashboard className="text-neutral-700  shrink-0 dark:text-neutral-200" />,
    },
    {
      label: t('wiki'),
      key: '/wiki',
      icon: <Book className="text-neutral-700 dark:text-neutral-200 shrink-0" />,
    },
    {
      label: 'Chat',
      key: '/chat',
      icon: <MessageSquare className="text-neutral-700 dark:text-neutral-200 shrink-0" />,
    },
    {
      label: t('knowledge'),
      key: '/knowledge',
      icon: <FolderPen className="text-neutral-700 dark:text-neutral-200 shrink-0" />,
    },
    {
      label: t('discover'),
      key: '/discover',
      icon: <Store className="text-neutral-700 dark:text-neutral-200 shrink-0" />,
    },
  ];

  // 处理菜单点击事件
  const handleMenuClick = ({ key }: { key: string }) => {
    if (key && key !== '#' && key !== pathname) {
      router.push(key);
    }
  };

  // 获取当前选中的菜单项
  const getSelectedKeys = () => {
    const currentPath = pathname;
    // 检查是否有完全匹配的路径
    const exactMatch = links.find((link) => link.key === currentPath);
    if (exactMatch) {
      return [currentPath];
    }

    // 检查是否有路径前缀匹配
    const prefixMatch = links.find((link) => link.key !== '#' && currentPath.startsWith(link.key));
    if (prefixMatch) {
      return [prefixMatch.key];
    }

    return [];
  };

  return (
    <div className="py-4 h-full border-r border-neutral-100 dark:border-neutral-700 flex flex-col justify-between">
      <div className="flex flex-col items-center">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          <LogoIcon />
        </div>
        <Menu
          selectedKeys={getSelectedKeys()}
          mode="inline"
          // theme="dark"
          inlineCollapsed={true}
          items={links}
          onClick={handleMenuClick}
          styles={(info) => {
            if (info?.props?.inlineCollapsed) {
              return {
                item: {
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 40,
                  height: 40,
                  padding: 0,
                  margin: '8px auto',
                },
                itemContent: {
                  display: 'none',
                },
                root: {
                  width: 60,
                  border: 0,
                },
              };
            }
            return {
              item: {
                padding: '0 16px',
              },
            };
          }}
        />
      </div>
      <div className="flex flex-col items-center">
        <Menu
          selectedKeys={pathname === '/setting' ? ['/setting'] : []}
          mode="inline"
          // theme="dark"
          inlineCollapsed={true}
          items={[
            {
              label: t('settings'),
              key: '/setting',
              icon: <Settings className="text-neutral-700 dark:text-neutral-200 shrink-0" />,
            },
          ]}
          onClick={handleMenuClick}
          styles={(info) => {
            if (info?.props?.inlineCollapsed) {
              return {
                item: {
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 40,
                  height: 40,
                  padding: 0,
                  margin: '4px auto',
                },
                itemContent: {
                  display: 'none',
                },
                root: {
                  width: 60,
                  border: 0,
                },
              };
            }
            return {
              item: {
                padding: '0 16px',
              },
            };
          }}
        />
        <div>
          <a className={`shrink-0 rounded-full mt-2  ${styles.avatar}`}>
            <Image
              src={
                user?.avatar ||
                'https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ2l0aHViL2ltZ18zMVJQeVNaTWNueUN3dnIxdkh2U3ZEczV5R0YifQ'
              }
              className="shrink-0 rounded-full"
              width={40}
              height={40}
              alt="Avatar"
            />
          </a>
        </div>
      </div>
    </div>
  );
};
