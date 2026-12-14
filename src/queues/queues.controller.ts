import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { QueuesService } from './queues.service';
import { CallNextDto, JoinQueueDto, UpdateTicketStatusDto } from './dto/queue.dto';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Quelo SmartQueue')
@Controller('quelo/queues')
export class QueuesController {
  constructor(private readonly service: QueuesService) {}

  @Post('join')
  @UseGuards(OptionalJwtAuthGuard)
  joinQueue(@Body() dto: JoinQueueDto, @CurrentUser() user: AuthUser | null) {
    return this.service.joinQueue(dto, user);
  }

  @Get('my-tickets')
  @UseGuards(OptionalJwtAuthGuard)
  getMyTickets(@CurrentUser() user: AuthUser | null) {
    return this.service.getMyTickets(user);
  }

  @Get('institution/:institutionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  getInstitutionQueue(@Param('institutionId', ParseIntPipe) institutionId: number) {
    return this.service.getInstitutionQueue(institutionId);
  }

  @Get('service/:serviceId/live')
  getLiveServiceQueue(@Param('serviceId', ParseIntPipe) serviceId: number) {
    return this.service.getLiveServiceQueue(serviceId);
  }

  @Post('service/:serviceId/call-next')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  callNext(@Param('serviceId', ParseIntPipe) serviceId: number, @Body() dto: CallNextDto) {
    return this.service.callNext(serviceId, dto?.counterName || 'Counter 1');
  }

  @Put(':ticketId/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  updateStatus(@Param('ticketId', ParseIntPipe) ticketId: number, @Body() dto: UpdateTicketStatusDto) {
    return this.service.updateTicketStatus(ticketId, dto);
  }

  @Delete(':ticketId/cancel')
  @UseGuards(OptionalJwtAuthGuard)
  cancelTicket(@Param('ticketId', ParseIntPipe) ticketId: number) {
    return this.service.cancelTicket(ticketId);
  }
}
