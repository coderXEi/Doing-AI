import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import { pathToRegexp } from 'path-to-regexp';
import {
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserSession } from '@thallesp/nestjs-better-auth';
import { auth } from 'src/module/system/auth/auth';

import { UserService } from 'src/module/system/user/user.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private globalWhiteList = [];
  constructor(
    private readonly reflector: Reflector,
    @Inject(UserService)
    private readonly userService: UserService,
    private readonly config: ConfigService,
  ) {
    super();
    this.globalWhiteList = this.config.get('perm.router.whitelist')?.map((v: any) => ({
      ...v,
      path: `${this.config.get('app.prefix')}${v.path}`,
    }));
  }

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const notRequireAuth = this.reflector.getAllAndOverride('notRequireAuth', [
      ctx.getClass(),
      ctx.getHandler(),
    ]);

    // 获取 better-auth session
    const request = ctx.switchToHttp().getRequest();

    // 构建 headers，确保 cookie 正确传递
    const headers = new Headers();

    // 复制所有请求头
    if (request.headers) {
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) {
          headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
        }
      });
    }

    const session: UserSession = await auth.api.getSession({
      headers,
    });

    if (notRequireAuth) {
      if (session?.user?.id) {
        request.session = session;
        try {
          const fullInfo: any = await this.userService.getFullInfo(session?.user.id);
          request.user = {
            ...fullInfo,
            user: {
              ...fullInfo.user,
              userId: session?.user.id,
            },
          };
        } catch {
          // Ignore hydration errors for unauthenticated routes
        }
      }
      await this.jumpActivate(ctx);
      return true;
    }

    const isInWhiteList = this.checkWhiteList(ctx);
    if (isInWhiteList) {
      await this.jumpActivate(ctx);
      return true;
    }

    if (session?.user?.id) {
      request.session = session;
      try {
        const fullInfo: any = await this.userService.getFullInfo(session?.user.id);
        request.user = {
          ...fullInfo,
          user: {
            ...fullInfo.user,
            userId: session?.user.id,
          },
        };
      } catch {
        // Ignore hydration errors and fall back to JWT token auth
      }
    }

    // 回退到 JWT Token 认证
    const req = ctx.switchToHttp().getRequest();
    const accessToken = req.get('Authorization');

    if (!accessToken) throw new ForbiddenException('请重新登录');
    const atUserId = await this.userService.parseToken(accessToken);

    if (!atUserId) throw new UnauthorizedException('当前登录已过期，请重新登录');
    return await this.activate(ctx);
  }

  async activate(ctx: ExecutionContext) {
    return super.canActivate(ctx) as boolean;
  }

  /**
   * Attempt to skip auth verification while still hydrating request context
   * @param ctx execution context for the current request
   * @returns always resolves to true
   */
  async jumpActivate(ctx: ExecutionContext) {
    try {
      await this.activate(ctx);
    } catch (e) {
      // Silently ignore missing login state and continue
    }

    return true;
  }

  /**
   * Check whether the current route is part of the configured whitelist
   * @param ctx execution context for the current request
   * @returns true when the route matches whitelist rules
   */
  checkWhiteList(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const i = this.globalWhiteList.findIndex((route) => {
      // Ensure the HTTP method matches when defined
      if (!route.method || req.method.toUpperCase() === route.method.toUpperCase()) {
        // Match the url against the whitelist route expression
        return !!pathToRegexp(route.path).exec(req.route.path);
      }
      return false;
    });
    // Return true when the route is whitelisted; fall back to permission checks otherwise
    return i > -1;
  }
}
