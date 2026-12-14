import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiPropertyOptional({ example: 'alex@example.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 'alexmorgan' })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({ example: 'Secret123' })
  @IsString()
  @MinLength(1)
  password: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'Alex' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Morgan' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'alexmorgan' })
  @IsString()
  @MinLength(3)
  username: string;

  @ApiProperty({ example: 'alex@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+250 788 000 000' })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ example: 'Secret123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ description: 'Self-registration is always restricted to USER role for security.' })
  @IsOptional()
  @IsString()
  role?: string;
}
