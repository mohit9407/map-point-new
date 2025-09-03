import { Controller, Post, Body, HttpCode, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    // You need to validate the user and fetch the User entity here
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      // You may want to throw an UnauthorizedException or similar here
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }
}