import 'dotenv/config';

import { betterAuth } from 'better-auth';
import type { BetterAuthOptions } from 'better-auth';

import { typeormAdapter } from '@jazim/typeorm-better-auth';
import { dataSource } from 'src/database/data-source';
import { jwt } from 'better-auth/plugins';

const DEFAULT_ENTITIES = {
  user: 'UserEntity',
  account: 'AccountEntity',
  session: 'SessionEntity',
  verification: 'VerificationEntity',
} as const;

const authOptions: BetterAuthOptions = {
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: typeormAdapter(dataSource, {
    provider: 'postgres',
    entities: {
      ...DEFAULT_ENTITIES,
    },
  }),
  user: {
    modelName: 'sys_user',
    fields: {
      name: 'nickName',
      image: 'avatar',
      createdAt: 'createTime',
      updatedAt: 'updatedTime',
    },
    // Allow persisting custom columns on user table.
    // Without this, better-auth may ignore extra properties during create/update.
    additionalFields: {
      userName: {
        type: 'string',
        input: false,
        required: false,
      },
    },
  },

  session: {
    modelName: 'auth_session',
    cookieCache: {
      enabled: true,
      strategy: 'jwt',
      refreshCache: true,
    },
  },

  account: {
    modelName: 'auth_account',
  },
  verification: {
    modelName: 'auth_verification',
  },
  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    ...(process.env.CORS_ORIGINS?.split(',').map((origin) => origin.trim()) || []),
  ],
  // plugins: [
  //   jwt({
  //     disableSettingJwtHeader: true,
  //     jwks: {
  //       disablePrivateKeyEncryption: false,
  //     },
  //     jwt: {
  //       definePayload: ({ user }) => {
  //         return {
  //           id: user.id,
  //           email: user.email,
  //         };
  //       },
  //     },
  //   }),
  // ],
  advanced: {
    cookiePrefix: 'doing',
    cookies: {
      session_data: {
        attributes: {
          httpOnly: false,
          sameSite: 'lax',
          maxAge: 604800, // 设置为 7 天后过期
        },
      },
    },
    database: {
      generateId: (options) => {
        return false;
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const { id, ...rest } = user;

          const { createdAt, updatedAt, name, userName, image } = rest;
          const account = {
            ...rest,
            name,
            userName,
            nickName: name,
            avatar: image,
            updatedTime: updatedAt,
            createTime: createdAt,
          };
          return {
            data: {
              ...account,
            },
          };
        },
      },
    },
  },
  socialProviders: {
    /**
     * Google OAuth 配置
     * 设置说明：
     * - clientId: 从 Google Cloud Console 获取
     * - clientSecret: 从 Google Cloud Console 获取
     * - accessType: "offline" - 获取刷新令牌
     * - prompt: "select_account consent" - 始终请求同意和账户选择
     *
     * 回调 URL: {baseURL}/api/auth/callback/google
     */
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      // 获取刷新令牌（仅首次授权时）
      accessType: 'offline',
    },
    /**
     * GitHub OAuth 配置
     * 设置说明：
     * - clientId: 从 GitHub Developer Portal 获取
     * - clientSecret: 从 GitHub Developer Portal 获取
     * - 注意：GitHub 不提供刷新令牌，访问令牌永久有效（除非被撤销）
     * - 确保 GitHub App 具有 user:email 作用域
     *
     * 回调 URL: {baseURL}/api/auth/callback/github
     */
    github: {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      mapProfileToUser: (profile: any) => ({
        ...profile,
        userName: profile.login,
      }),
      // 可选：请求特定的 scopes
      // scopes: ['user:email', 'read:user'],
    },
  },
  logger: {
    // level: 'error', // 仅记录真实错误
    // disabled: process.env.NODE_ENV !== 'production', // 生产环境禁用，开发环境保留以调试
    level: process.env.NODE_ENV === 'production' ? 'error' : 'debug',
    disabled: process.env.NODE_ENV === 'production',
  },
};

/**
 * 创建认证实例工厂函数 - 包含自定义的 token 和 Redis 逻辑
 * @param authHooksService BetterAuth hooks 服务
 * @returns 完整的 betterAuth 实例，包含 hooks
 */
export const createAuthInstance = (authHooksService: any): ReturnType<typeof betterAuth> => {
  return betterAuth({
    ...authOptions,
    // hooks: {
    //   after: createAuthMiddleware(async (ctx: any) => {
    //     // const newSession = ctx.context.newSession as any;
    //     // console.log('Hook triggered for path:', ctx.path);
    //     // console.log('Context keys:', Object.keys(ctx.context));
    //     // console.log('newSession exists:', !!ctx.context.newSession);
    //     // console.log('session exists:', ctx.context);
    //     if (ctx && ctx.setCookies) {
    //       console.log('🚀 ~ log ctx.setCookies ~:', ctx.setCookies);

    //       ctx.setCookies('auth_token', '1122233');
    //     }
    //     // if (ctx.context.newSession) {
    //     //   console.log('newSession structure:', JSON.stringify(ctx.context.newSession, null, 2));
    //     // }

    //     // // 登录/注册/社交登录完成后，注入自定义 token 和 Redis 逻辑
    //     // if (newSession && newSession.user) {
    //     //   try {
    //     //     // 调用 AuthHooksService 处理自定义逻辑
    //     //     const authResult = await authHooksService.handleAuthSuccess(
    //     //       newSession.user.id,
    //     //       ctx.request,
    //     //     );

    //     //     // 设置自定义 cookies
    //     //     ctx.setCookies('auth_token', authResult.token);
    //     //     ctx.setCookies('auth_uuid', authResult.uuid);
    //     //   } catch (error) {
    //     //     console.error('Failed to create auth token:', error);
    //     //   }
    //     // }
    //   }),
    // },
  });
};

/**
 * 基础的 BetterAuth 实例 - 用于 BetterAuth.forRoot()
 * 不包含 hooks，因为依赖注入无法在模块声明时进行
 */
export const auth: ReturnType<typeof betterAuth> = betterAuth(authOptions);
