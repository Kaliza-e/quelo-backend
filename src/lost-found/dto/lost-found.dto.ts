import { IsArray, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReportItemDto {
  @ApiProperty({ enum: ['LOST', 'FOUND'] })
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dateOccurred?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageUrls?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  institutionId?: number;
}

export class SubmitClaimDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  claimantName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  claimantEmail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  claimantPhone?: string;

  @ApiProperty()
  @IsString()
  proofDetails: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  identifyingMarks?: string;
}

export class ReviewClaimDto {
  @ApiProperty({ enum: ['APPROVED', 'REJECTED'] })
  @IsString()
  status: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reviewNotes?: string;
}
