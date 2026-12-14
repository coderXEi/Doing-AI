import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { UserController } from './user.controller';

/**
 * 个人中心的四个接口是自助操作：任何已登录用户（哪怕没有任何权限点）都必须可以调用，
 * 否则前端 `settings/profile`、`settings/account` 页面会被 403 拦住。
 * 后台管理类接口则必须继续受权限点保护。
 */
describe('userController permissions', () => {
  const guard = new PermissionGuard(new Reflector());

  const createContext = (handler: (...args: any[]) => any, permissions: string[] = []) =>
    ({
      getClass: () => UserController,
      getHandler: () => handler,
      switchToHttp: () => ({ getRequest: () => ({ user: { permissions } }) }),
    }) as unknown as ExecutionContext;

  const handlerOf = (name: string) => UserController.prototype[name] as (...args: any[]) => any;

  it.each(['profile', 'updateProfile', 'avatar', 'updatePwd'])(
    'allows %s for a signed-in user without permission points',
    async (name) => {
      await expect(guard.canActivate(createContext(handlerOf(name)))).resolves.toBe(true);
    },
  );

  it('still blocks admin endpoints unless the permission point is granted', async () => {
    const handler = handlerOf('create');

    await expect(guard.canActivate(createContext(handler))).resolves.toBe(false);
    await expect(guard.canActivate(createContext(handler, ['system:user:add']))).resolves.toBe(
      true,
    );
  });

  it('allows admin endpoints for users holding the wildcard permission', async () => {
    const handler = handlerOf('update');

    await expect(guard.canActivate(createContext(handler, ['*:*:*']))).resolves.toBe(true);
  });
});
