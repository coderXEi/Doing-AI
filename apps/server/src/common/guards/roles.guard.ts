import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    // Global configuration
    const req = ctx.switchToHttp().getRequest();

    const role = this.reflector.getAllAndOverride('role', [ctx.getClass(), ctx.getHandler()]);

    // Skip authorization if no role decorator is present
    if (role) {
      return this.hasRole(role, req.user.roles);
    }

    return true;
  }

  /**
   * Determine whether the user belongs to the specified role
   * @param role required role
   * @param roles roles assigned to the user
   * @returns true if role is matched
   */
  hasRole(role: string, roles: string[]) {
    return roles.some((v) => v === role);
  }
}
