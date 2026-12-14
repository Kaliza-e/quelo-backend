import { IsInt, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class JoinQueueDto {
  @ApiProperty()
  @IsInt()
  serviceId: number;

  @ApiPropertyOptional({ default: 'REMOTE', enum: ['REMOTE', 'ONSITE'] })
  @IsOptional()
  @IsString()
  joinMode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  guestName?: string;
}

export class UpdateTicketStatusDto {
  @ApiProperty({ enum: ['WAITING', 'CALLED', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED'] })
  @IsString()
  status: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  counterName?: string;
}

export class CallNextDto {
  @ApiPropertyOptional({ default: 'Counter 1' })
  @IsOptional()
  @IsString()
  counterName?: string;
}
