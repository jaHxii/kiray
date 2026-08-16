import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WsJwtAuthGuard implements CanActivate {
  private logger: Logger = new Logger(WsJwtAuthGuard.name);

  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: Socket = context.switchToWs().getClient<Socket>();
    const token = this.extractTokenFromHandshake(client);

    if (!token) {
      this.logger.warn('No token provided in WebSocket handshake');
      throw new WsException('Unauthorized: No token provided.');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });
      
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user) {
        this.logger.warn(`User with ID ${payload.sub} not found.`);
        throw new WsException('Unauthorized: User not found.');
      }

      client['user'] = user;
      this.logger.log(`User ${user.id} authenticated for WebSocket connection.`);
    } catch (e) {
      this.logger.error('WebSocket authentication error:', e.message);
      throw new WsException('Unauthorized: Invalid token.');
    }
    return true;
  }

  private extractTokenFromHandshake(client: Socket): string | undefined {
    const authHeader = client.handshake.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7, authHeader.length);
    }

    const tokenFromQuery = client.handshake.query.token as string;
    if (tokenFromQuery) {
      return tokenFromQuery;
    }

    return undefined;
  }
}