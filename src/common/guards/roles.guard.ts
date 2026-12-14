import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

const normalizeRole = (raw?: string): string => {
  const r = (raw || 'USER').toUpperCase();
  if (r === 'ADMIN' || r === 'PLATFORM_ADMIN') return 'PLATFORM_ADMIN';
  if (r === 'INSTITUTION_ADMIN') return 'INSTITUTION_ADMIN';
  if (r === 'DRIVER' || r === 'OPERATOR') return 'OPERATOR';
  return 'USER';
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const userRole = normalizeRole(request.user?.role);
    const allowedNormalized = requiredRoles.map((r) => normalizeRole(r));
    return allowedNormalized.includes(userRole);
  }
}
