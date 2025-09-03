import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/users.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) { }

  async validateUser(email: string, password: string): Promise<User | null> {

    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new Error('Invalid email and password');
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new Error('Invalid email and password');
    }

    return user;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id };

    return {
      user,
      access_token: this.jwtService.sign(payload),
    };
  }

  async validateUserById(id: string): Promise<User | null> {
    const user = await this.usersService.findById(id);
    if (user) {
      return user;
    }
    return null;
  }
}