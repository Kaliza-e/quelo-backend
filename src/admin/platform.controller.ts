import { Body, Controller, Get, Param, ParseIntPipe, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PlatformService } from './platform.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Quelo Platform Administration')
@Controller('quelo/platform')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PLATFORM_ADMIN')
@ApiBearerAuth()
export class PlatformController {
  constructor(private readonly service: PlatformService) {}

  @Get('overview')
  getOverview() {
    return this.service.getOverview();
  }

  @Get('institutions')
  getAllInstitutions() {
    return this.service.getAllInstitutions();
  }

  @Put('institutions/:id/status')
  updateInstitutionStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: string },
    @CurrentUser() actor: AuthUser | null,
  ) {
    return this.service.updateInstitutionStatus(id, body.status || 'APPROVED', actor);
  }

  @Get('users')
  getAllUsers() {
    return this.service.getAllUsers();
  }

  @Put('users/:id/role')
  updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { role: string },
    @CurrentUser() actor: AuthUser | null,
  ) {
    return this.service.updateUserRole(id, body.role || 'USER', actor);
  }

  @Get('audit-logs')
  getAuditLogs() {
    return this.service.getAuditLogs();
  }
}
