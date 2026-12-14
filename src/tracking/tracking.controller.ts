import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TrackingService } from './tracking.service';
import { UpdateBusLocationDto } from './dto/tracking.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Tracking')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly service: TrackingService) {}

  @Post('update')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ingest validated GPS coordinates for a bus and broadcast to live subscribers' })
  updateLocation(@Body() dto: UpdateBusLocationDto) {
    return this.service.ingestLocation(dto, 'gps');
  }

  @Get('bus/:busId')
  @ApiOperation({ summary: 'Get latest known location and freshness metadata for a bus' })
  getBusLocation(@Param('busId', ParseIntPipe) busId: number) {
    return this.service.getLatestForBus(busId);
  }

  @Get()
  @ApiOperation({ summary: 'List all currently tracked live bus locations' })
  getAllLive() {
    return this.service.getAllLive();
  }
}
