import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Logger, Inject, forwardRef } from '@nestjs/common';
import { Message } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('MessagesGateway');
  private connectedUsers: Map<string, Socket[]> = new Map();

  constructor(
    @Inject(forwardRef(() => MessagesService)) private readonly messagesService: MessagesService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token) {
      this.logger.warn(`Client connected without token: ${client.id}`);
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
      this.logger.log(`Client authenticated and connected: ${client.id}, User ID: ${userId}`);
      client.join(userId);
    } catch (error) {
      this.logger.error(`Authentication failed for client ${client.id}: ${error.message}`);
      client.emit('error', 'Authentication failed.');
      return client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client['user']?.sub;
    if (userId && this.connectedUsers.has(userId)) {
      const userSockets = this.connectedUsers.get(userId).filter(socket => socket.id !== client.id);
      if (userSockets.length === 0) {
        this.connectedUsers.delete(userId);
      } else {
        this.connectedUsers.set(userId, userSockets);
      }
      this.logger.log(`Client disconnected: ${client.id}, User ID: ${userId}`);
    } else {
      this.logger.log(`A client disconnected before being fully authenticated: ${client.id}`);
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody() createMessageDto: CreateMessageDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const senderId = client['user']?.sub;
    if (!senderId) {
      this.logger.error('Could not find senderId on authenticated socket: ' + client.id);
      client.emit('error', 'Authentication error, please reconnect.');
      return;
    }

    try {
      await this.messagesService.create(createMessageDto, senderId);
    } catch (error) {
      this.logger.error(`Failed to handle sendMessage: ${error.message}`, error.stack);
      client.emit('error', error.message);
    }
  }

  sendMessageToUser(userId: string, message: Message) {
    const userSockets = this.connectedUsers.get(userId);
    if (userSockets && userSockets.length > 0) {
      this.logger.log(`Sending message to user ${userId} via ${userSockets.length} socket(s)`);
      userSockets.forEach(socket => socket.emit('receiveMessage', message));
    } else {
      this.logger.log(`User ${userId} not connected, message not sent via WebSocket in real-time.`);
    }
  }

  broadcastSystemMessage(message: string) {
    this.server.emit('systemMessage', { text: message });
    this.logger.log(`Broadcasting system message: ${message}`);
  }
}