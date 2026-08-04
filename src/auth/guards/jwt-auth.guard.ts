import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      throw new ForbiddenException('Access Denied: Token missing');
    }

    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_ACCESS_SECRET,
      });
      request['user'] = payload; // Attach user object to request
      return true;
    } catch (error) {
      throw new ForbiddenException('Access Denied: Invalid token');
    }
  }

  private extractToken(request: Request): string | null {
    // Prefer the httpOnly access_token cookie; fall back to Bearer header.
    const cookieToken = (request as any).cookies?.['access_token'];
    if (cookieToken) return cookieToken;

    const authHeader = request.headers['authorization'];
    if (!authHeader) return null;
    return authHeader.split(' ')[1] ?? null;
  }
}
