import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './users.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) { }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });
    return this.usersRepository.save(user);
  }

  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    return user;
  }

  async findById(id: string | string): Promise<User | null> {
    return this.usersRepository.findOneBy({ id }) ?? null;
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({ email });
    if (!user) {
      throw new Error(`User with email ${email} not found`);
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    await this.usersRepository.update(id, updateUserDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.usersRepository.delete(id);
  }

  async findUsersInBounds({ eastLng, northLat, southLat, westLng, clientId }: {
    southLat: number,
    northLat: number,
    westLng: number,
    eastLng: number,
    clientId?: string;
  }): Promise<User[]> {
    let query = this.usersRepository
      .createQueryBuilder('user')
      .where('user.lat BETWEEN :southLat AND :northLat', { southLat, northLat })
      .andWhere('user.lng BETWEEN :westLng AND :eastLng', { westLng, eastLng })
      .andWhere('user.status = :status', { status: 'online' });

    if (clientId) {
      // Show only providers + this one client
      query = query.andWhere(
        '(user.roles = :providerRole OR user.id = :clientId)',
        { providerRole: 'provider', clientId },
      );
    } else {
      // Default → only providers
      query = query.andWhere('user.roles = :providerRole', { providerRole: 'provider' });
    }

    return query.getMany();
  }
}