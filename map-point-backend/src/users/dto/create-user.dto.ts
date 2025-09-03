import { UserStatusEnum, UserRoleEnum } from '../users.entity';
import { IsEnum, IsOptional, IsString, IsEmail, IsNumber, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsEnum(UserStatusEnum)
  @IsOptional()
  status?: UserStatusEnum;

  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsEnum(UserRoleEnum)
  @IsOptional()
  roles?: UserRoleEnum;
}