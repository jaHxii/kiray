import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Inject, forwardRef } from '@nestjs/common';
import { Notification } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { NotificationsService } from './notifications.service';

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('NotificationsGateway');
  private connectedUsers: Map<string, Socket[]> = new Map();

  constructor(
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => NotificationsService))
    private readonly notificationsService: NotificationsService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token) {
      this.logger.warn(`Notifications client connected without token: ${client.id}`);
      return client.disconnect();
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, { secret: process.env.JWT_SECRET });
      const userId = payload.sub;
      client['user'] = payload;

      if (!this.connectedUsers.has(userId)) {
        this.connectedUsers.set(userId, []);
      }
      this.connectedUsers.get(userId).push(client);
      this.logger.log(`User ${userId} connected to notifications. Total connections: ${this.connectedUsers.get(userId).length}`);

      const unread = await this.notificationsService.getUserNotifications(userId, true);
      client.emit('initialUnreadNotifications', unread);
    } catch (error) {
      this.logger.error(`Auth failed for notifications client ${client.id}: ${error.message}`);
      client.emit('error', 'Authentication failed.');
      return client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client['user']?.sub;
    if (userId && this.connectedUsers.has(userId)) {
      const updatedSockets = this.connectedUsers.get(userId).filter(s => s.id !== client.id);
      if (updatedSockets.length > 0) {
        this.connectedUsers.set(userId, updatedSockets);
      } else {
        this.connectedUsers.delete(userId);
      }
      this.logger.log(`User ${userId} disconnected from notifications.`);
    }
  }

  sendNotificationToUser(userId: string, notification: Notification) {
    const userSockets = this.connectedUsers.get(userId);
    if (userSockets && userSockets.length > 0) {
      this.logger.log(`Sending notification to user ${userId} via ${userSockets.length} socket(s)`);
      userSockets.forEach(socket => socket.emit('newNotification', notification));
    } else {
      this.logger.log(`User ${userId} not connected to notifications, not sending real-time.`);
    }
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(@MessageBody() notificationId: string, @ConnectedSocket() client: Socket): Promise<void> {
    const userId = client['user']?.sub;
    if (!userId || !notificationId) {
      client.emit('error', 'Invalid request to mark notification as read.');
      return;
    }
    try {
      await this.notificationsService.markAsRead(notificationId, userId);
      client.emit('notificationRead', notificationId);
    } catch (error) {
      this.logger.error(`Failed to mark notification ${notificationId} as read for user ${userId}.`, error.stack);
      client.emit('error', { message: 'Failed to mark notification as read.', notificationId });
    }
  }
}