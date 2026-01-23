'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { usePathname } from 'next/navigation';
import { useRouter } from '@bprogress/next/app';
import { useUser, authClient } from '@/provider/workspace';
import { createStaticStyles } from 'antd-style';
import { Avatar, Button, Divider, Menu, Popover } from 'antd';
import {
  LayoutDashboard,
  Settings,
  Book,
  Store,
  FolderPen,
  MessageSquare,
  LogOut,
} from 'lucide-react';
import { logout } from '@/services/user';

const styles = createStaticStyles(({ css }) => {
  return {
    avatar: css`
      display: flex;
      justify-content: center;
      align-items: center;
      width: 40px;
      height: 40px;
      position: relative;
      box-sizing: border-box;
      background: transparent;
      box-shadow: 0 0 0 0 #222222;
      transition: box-shadow 200ms ease-out;
      &:hover {
        box-shadow: 0 0 0 2px #222222;
        &::before {
          transform: skewX(-45deg) translateX(400%);
          transition: transform 200ms ease-out;
        }
      }
      &::before {
        content: '';
        position: absolute;
        width: 25%;
        height: 100%;
        background: rgba(255, 255, 255, 0.5);
        overflow: hidden;
        box-sizing: border-box;
        transform: skewX(-45deg) translateX(-400%);
        transition: transform 200ms ease-out;
      }
    `,
    popover: css`
      width: 300px;
      padding: 0 !important;
      border-radius: 8px !important;
      box-shadow:
        0 0 0 1px rgba(0, 0, 0, 0.03),
        0 6px 16px 0 rgba(0, 0, 0, 0.08),
        0 3px 6px -4px rgba(0, 0, 0, 0.12),
        0 9px 28px 8px rgba(0, 0, 0, 0.05) !important;
    `,
    userHeader: css`
      display: flex;
      padding: 12px;
      align-items: center;
      gap: 12px;
    `,
    left: css`
      display: flex;
      gap: 12px;
      align-items: center;
    `,
    userMeta: css`
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    `,
    userNameRow: css`
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    `,
    userName: css`
      font-size: 18px;
      line-height: 1.2;
      max-width: 150px;
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    `,
    userSub: css`
      font-size: 15px;
      color: #8c8c8c;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    `,
    logoutButton: css`
      height: 40px !important;
      justify-content: flex-start !important;
      align-items: center;
      padding: 6px 12px !important;
      border-radius: 8px !important;
      color: #080808 !important;
    `,
  };
});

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

export const Aside = () => {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('workspace.sidebar');
  const avatarSrc =
    user?.avatar ||
    'https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ2l0aHViL2ltZ18zMVJQeVNaTWNueUN3dnIxdkh2U3ZEczV5R0YifQ';
  const displayName = user?.nickName || user?.userName;
  const displayHandle = user?.userName || user?.email;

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
      label: t('chat'),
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
  const onMenuClick = ({ key }: { key: string }) => {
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

  const onSignOut = async () => {
    try {
      await logout();
      await authClient.signOut();
    } catch (error) {
      // Ignore logout errors and clear local session regardless.
    } finally {
      localStorage.removeItem('token');
      router.push(`/signin?redirect=${window.location.pathname}`);
    }
  };

  const popoverContent = (
    <>
      <div className={styles.userHeader}>
        <div className={styles.left}>
          <Avatar size={48} src={avatarSrc} />
          <div className={styles.userMeta}>
            <span className={styles.userName}>{displayName}</span>
            <span className={styles.userSub}>{displayHandle}</span>
          </div>
        </div>
        <div></div>
      </div>
      <Divider size="small" />
      <div style={{ padding: 4 }}>
        <Button
          type="text"
          icon={<LogOut size={16} />}
          classNames={{
            root: styles.logoutButton,
          }}
          onClick={onSignOut}
          block
        >
          {t('logout')}
        </Button>
      </div>
    </>
  );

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
          onClick={onMenuClick}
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
          onClick={onMenuClick}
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
        <Popover
          trigger="click"
          placement="rightBottom"
          classNames={{
            container: styles.popover,
          }}
          arrow={false}
          content={popoverContent}
        >
          <button
            type="button"
            aria-label="User menu"
            className={`shrink-0 rounded-full mt-2 ${styles.avatar}`}
          >
            <Image
              src={avatarSrc}
              className="shrink-0 rounded-full"
              width={40}
              height={40}
              alt="Avatar"
            />
          </button>
        </Popover>
      </div>
    </div>
  );
};
