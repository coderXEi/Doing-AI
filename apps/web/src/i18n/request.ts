import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

/**
 * 国际化文件结构说明：
 *
 * 支持两种加载方式：
 * 1. 新方式（推荐）：按页面拆分
 *    locales/
 *    ├── en/
 *    │   ├── common.json     (共用文本)
 *    │   ├── home.json       (首页)
 *    │   ├── about.json      (关于页面)
 *    │   ├── signin.json     (登录页)
 *    │   ├── signup.json     (注册页)
 *    │   ├── contact.json    (联系页)
 *    │   ├── faq.json        (常见问题)
 *    │   └── privacy.json    (隐私政策)
 *    └── zh/ (同上)
 *
 * 2. 旧方式（向后兼容）：单文件方式
 *    ├── en.json
 *    └── zh.json
 *
 * 页面组件正常读取，无需改动：
 * const t = useTranslations('home');  // 对应 home.json
 * const common = useTranslations('common');  // 对应 common.json
 */

const LOCALE_PAGE_FILES = [
  'common',
  'home',
  'about',
  'signin',
  'signup',
  'contact',
  'faq',
  'privacy',
  'workspace',
];

async function loadMessages(locale: string): Promise<Record<string, any>> {
  const messages: Record<string, any> = {};

  // 尝试按页面加载（新结构）
  for (const page of LOCALE_PAGE_FILES) {
    try {
      const module = await import(`./locales/${locale}/${page}.json`);
      Object.assign(messages, module.default);
    } catch (_) {
      // 页面文件可选，某些页面可能不存在
    }
  }

  // 如果成功加载了页面文件，返回合并结果
  if (Object.keys(messages).length > 0) {
    return messages;
  }

  // 降级：尝试加载单文件（旧结构）
  try {
    const defaultLocale = 'default';
    const module = await import(`./locales/${defaultLocale}.ts`);
    return module.default;
  } catch (_) {
    return {};
  }
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (locale?.startsWith('zh')) {
    locale = 'zh';
  } else {
    locale = 'en';
  }

  if (!locale || !routing.locales.includes(locale as any)) {
    const messages = await loadMessages(routing.defaultLocale);
    return {
      locale: routing.defaultLocale,
      messages,
    };
  }

  const messages = await loadMessages(locale);
  return {
    locale,
    messages,
  };
});
