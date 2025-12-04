import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    // Global configuration
    const req = ctx.switchToHttp().getRequest();

    const prem = this.reflector.getAllAndOverride('permission', [ctx.getClass(), ctx.getHandler()]);

    // Skip authorization if no permission decorator is present
    if (prem) {
      return this.hasPermission(prem, req.user.permissions);
    }

    return true;
  }

  /**
   * Check whether the user holds the required permission
   * @param permission required permission string
   * @param permissions list of permissions assigned to the user
   * @returns true if permission is satisfied
   */
  hasPermission(permission: string, permissions: string[]) {
    const AllPermission = '*:*:*';
    return permissions.includes(AllPermission) || permissions.some((v) => v === permission);
  }
}
