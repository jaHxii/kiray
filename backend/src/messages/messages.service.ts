import { Injectable, NotFoundException, ForbiddenException, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Message } from '@prisma/client';
import { MessagesGateway } from './messages.gateway';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class MessagesService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => MessagesGateway)) private messagesGateway: MessagesGateway,
    private notificationsService: NotificationsService,
  ) {}

  async create(createMessageDto: CreateMessageDto, senderId: string): Promise<Message> {
    const { receiverId, content, bookingId, listingId } = createMessageDto;

    const recipient = await this.prisma.user.findUnique({ where: { id: receiverId } });
    if (!recipient) {
      throw new NotFoundException(`Recipient with ID "${receiverId}" not found.`);
    }

    if (bookingId) {
      const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
      if (!booking) {
        throw new NotFoundException(`Booking with ID "${bookingId}" not found.`);
      }
    }
    if (listingId) {
      const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
      if (!listing) {
        throw new NotFoundException(`Listing with ID "${listingId}" not found.`);
      }
    }

    const message = await this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        content,
        bookingId,
        listingId,
      },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
      },
    });

    this.messagesGateway.sendMessageToUser(message.senderId, message);
    this.messagesGateway.sendMessageToUser(message.receiverId, message);

    if (message) {
      await this.notificationsService.triggerNewMessageNotification(message);
    }

    return message;
  }

  async findAllForUser(userId: string): Promise<Message[]> {
    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findConversation(userId1: string, userId2: string): Promise<Message[]> {
    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getConversations(userId: string) {
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: { select: { id: true, name: true, avatarUrl: true } },
        receiver: { select: { id: true, name: true, avatarUrl: true } },
        listing: { select: { id: true, title: true, imageUrl: true } },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const conversationMap = new Map<string, any>();

    for (const message of messages) {
      if (!message.listingId) {
        continue;
      }

      const otherUser = message.senderId === userId ? message.receiver : message.sender;
      const conversationKey = `${otherUser.id}-${message.listingId}`;

      if (!conversationMap.has(conversationKey)) {
        conversationMap.set(conversationKey, {
          otherUser,
          listing: message.listing,
          lastMessage: message,
          unreadCount: 0,
        });
      }

      const conversation = conversationMap.get(conversationKey);
      if (!message.isRead && message.receiverId === userId) {
        conversation.unreadCount += 1;
      }
    }

    return Array.from(conversationMap.values());
  }

  async markAsRead(messageId: string, userId: string): Promise<Message> {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) {
      throw new NotFoundException(`Message with ID "${messageId}" not found.`);
    }
    if (message.receiverId !== userId) {
      throw new ForbiddenException('You can only mark messages sent to you as read.');
    }
    if (message.isRead) {
      return message;
    }
    return this.prisma.message.update({
      where: { id: messageId },
      data: { isRead: true },
    });
  }

  async deleteMessage(messageId: string, userId: string): Promise<Message> {
    const message = await this.prisma.message.findUnique({ where: { id: messageId } });
    if (!message) {
      throw new NotFoundException(`Message with ID "${messageId}" not found.`);
    }
    if (message.senderId !== userId) {
      throw new ForbiddenException('You can only delete messages you sent.');
    }
    return this.prisma.message.delete({ where: { id: messageId } });
  }
}