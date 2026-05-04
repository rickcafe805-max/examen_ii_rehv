// src/users/users.service.ts
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, Role } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async findAll(requestingUser: User): Promise<Omit<User, 'password'>[]> {
    // USER solo ve su propio perfil
    if (requestingUser.role === Role.USER) {
      const { password, ...result } = requestingUser;
      return [result as Omit<User, 'password'>];
    }
    // ADMIN y DEVELOPER ven todos
    const users = await this.userRepo.find();
    return users.map(({ password, ...u }) => u as Omit<User, 'password'>);
  }

  async findOne(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    const { password, ...result } = user;
    return result as Omit<User, 'password'>;
  }

  async create(dto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const exists = await this.userRepo.findOneBy({ username: dto.username });
    if (exists) throw new BadRequestException('El username ya está en uso');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      ...dto,
      password: hashed,
      role: Role.USER,
    });
    const saved = await this.userRepo.save(user);
    const { password, ...result } = saved;
    return result as Omit<User, 'password'>;
  }

  async update(id: string, dto: UpdateUserDto): Promise<Omit<User, 'password'>> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
    Object.assign(user, dto);
    const saved = await this.userRepo.save(user);
    const { password, ...result } = saved;
    return result as Omit<User, 'password'>;
  }

  async remove(id: string): Promise<{ message: string }> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    await this.userRepo.remove(user);
    return { message: 'Usuario eliminado correctamente' };
  }

  async makeAdmin(id: string, requestingUser: User): Promise<Omit<User, 'password'>> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    if (user.id === requestingUser.id) {
      throw new ForbiddenException('No puedes promoverte a ti mismo');
    }
    user.role = Role.ADMIN;
    const saved = await this.userRepo.save(user);
    const { password, ...result } = saved;
    return result as Omit<User, 'password'>;
  }
}