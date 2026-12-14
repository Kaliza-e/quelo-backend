import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InstitutionsService } from './institutions.service';
import { ApplyInstitutionDto, CreateBranchDto, CreateQueueServiceDto } from './dto/institution.dto';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Quelo Institutions')
@Controller('quelo/institutions')
export class InstitutionsController {
  constructor(private readonly service: InstitutionsService) {}

  @Get()
  getApproved() {
    return this.service.getApproved();
  }

  @Get(':id')
  getDetail(@Param('id', ParseIntPipe) id: number) {
    return this.service.getDetail(id);
  }

  @Post('apply')
  @UseGuards(OptionalJwtAuthGuard)
  apply(@Body() dto: ApplyInstitutionDto, @CurrentUser() user: AuthUser | null) {
    return this.service.apply(dto, user);
  }

  @Get(':id/branches')
  getBranches(@Param('id', ParseIntPipe) id: number) {
    return this.service.getBranches(id);
  }

  @Post(':id/branches')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  createBranch(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateBranchDto) {
    return this.service.createBranch(id, dto);
  }

  @Delete('branches/:branchId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  deleteBranch(@Param('branchId', ParseIntPipe) branchId: number) {
    return this.service.deleteBranch(branchId);
  }

  @Get(':id/services')
  getServices(@Param('id', ParseIntPipe) id: number) {
    return this.service.getServices(id);
  }

  @Post(':id/services')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  createService(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateQueueServiceDto) {
    return this.service.createService(id, dto);
  }

  @Delete('services/:serviceId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  deleteService(@Param('serviceId', ParseIntPipe) serviceId: number) {
    return this.service.deleteService(serviceId);
  }

  @Get(':id/stats')
  getStats(@Param('id', ParseIntPipe) id: number) {
    return this.service.getStats(id);
  }
}
