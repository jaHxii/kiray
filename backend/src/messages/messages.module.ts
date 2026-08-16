import { Module, forwardRef } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { MessagesGateway } from './messages.gateway';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuthModule } from '../auth/auth.module';
import { WsJwtAuthGuard } from '../auth/ws-jwt-auth.guard';

@Module({
  imports: [
    PrismaModule, 
    forwardRef(() => NotificationsModule), 
    AuthModule
  ],
  controllers: [MessagesController],
  providers: [MessagesService, MessagesGateway, WsJwtAuthGuard],
  exports: [MessagesService, MessagesGateway]
})
export class MessagesModule {}