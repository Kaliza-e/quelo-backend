import { Controller, Get, Param, ParseIntPipe, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get('user/:userId')
  getUserNotifications(@Param('userId', ParseIntPipe) userId: number) {
    return this.service.getUserNotifications(userId);
  }

  @Put(':notificationId/read')
  markAsRead(@Param('notificationId', ParseIntPipe) notificationId: number) {
    return this.service.markAsRead(notificationId);
  }
}
