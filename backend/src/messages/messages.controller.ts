import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  create(@Body() createMessageDto: CreateMessageDto, @Req() req: any) {
    return this.messagesService.create(createMessageDto, req.user.id);
  }

  @Get()
  findAllForUser(@Req() req: any) {
    return this.messagesService.findAllForUser(req.user.id);
  }

  @Get('conversation/:otherUserId')
  findConversation(
    @Param('otherUserId', ParseUUIDPipe) otherUserId: string,
    @Req() req: any,
  ) {
    return this.messagesService.findConversation(req.user.id, otherUserId);
  }

  @Get('conversations')
  getConversations(@Req() req: any) {
    return this.messagesService.getConversations(req.user.id);
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  markAsRead(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.messagesService.markAsRead(id, req.user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.messagesService.deleteMessage(id, req.user.id);
  }
}