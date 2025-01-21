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
      console.error('No token provided');
      throw new ForbiddenException('Access Denied: Token missing');
    }

    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_ACCESS_SECRET,
      });
      console.log('JWT Payload:', payload); // Log payload for debugging
      request['user'] = payload; // Attach user object to request
      return true;
    } catch (error) {
      console.error('Token verification failed:', error.message);
      throw new ForbiddenException('Access Denied: Invalid token');
    }
  }

  private extractToken(request: Request): string | null {
    const authHeader = request.headers['authorization'];
    if (!authHeader) {
      console.error('Authorization header missing');
      return null;
    }
    return authHeader.split(' ')[1] ?? null;
  }
}
