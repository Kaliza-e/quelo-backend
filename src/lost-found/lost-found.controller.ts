import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LostFoundService } from './lost-found.service';
import { ReportItemDto, ReviewClaimDto, SubmitClaimDto } from './dto/lost-found.dto';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Quelo Lost & Found')
@Controller('quelo/lost-found')
export class LostFoundController {
  constructor(private readonly service: LostFoundService) {}

  @Get('items')
  getItems(
    @Query('type') type?: string,
    @Query('category') category?: string,
    @Query('institutionId') institutionId?: string,
    @Query('q') q?: string,
  ) {
    return this.service.getItems({
      type,
      category,
      institutionId: institutionId ? Number(institutionId) : undefined,
      q,
    });
  }

  @Get('items/:id')
  getItemById(@Param('id', ParseIntPipe) id: number) {
    return this.service.getItemById(id);
  }

  @Post('items')
  @UseGuards(OptionalJwtAuthGuard)
  reportItem(@Body() dto: ReportItemDto, @CurrentUser() user: AuthUser | null) {
    return this.service.reportItem(dto, user);
  }

  @Get('my-items')
  @UseGuards(OptionalJwtAuthGuard)
  getMyItems(@CurrentUser() user: AuthUser | null) {
    return this.service.getMyItems(user);
  }

  @Post('items/:itemId/claims')
  @UseGuards(OptionalJwtAuthGuard)
  submitClaim(
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: SubmitClaimDto,
    @CurrentUser() user: AuthUser | null,
  ) {
    return this.service.submitClaim(itemId, dto, user);
  }

  @Get('my-claims')
  @UseGuards(OptionalJwtAuthGuard)
  getMyClaims(@CurrentUser() user: AuthUser | null) {
    return this.service.getMyClaims(user);
  }

  @Get('institution/:institutionId/claims')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  getInstitutionClaims(@Param('institutionId', ParseIntPipe) institutionId: number) {
    return this.service.getInstitutionClaims(institutionId);
  }

  @Get('claims')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  getAllClaims() {
    return this.service.getAllClaims();
  }

  @Put('claims/:claimId/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN')
  @ApiBearerAuth()
  reviewClaim(
    @Param('claimId', ParseIntPipe) claimId: number,
    @Body() dto: ReviewClaimDto,
    @CurrentUser() user: AuthUser | null,
  ) {
    return this.service.reviewClaim(claimId, dto, user);
  }
}
