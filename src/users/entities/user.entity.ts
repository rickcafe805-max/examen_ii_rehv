// src/users/entities/user.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum Role {
  USER = 'USER',
  DEVELOPER = 'DEVELOPER',
  ADMIN = 'ADMIN',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ example: 'uuid-generado' })
  id!: string;

  @Column()
  @ApiProperty({ example: 'Juan Pérez' })
  nombre!: string;

  @Column({ unique: true })
  @ApiProperty({ example: 'juanp' })
  username!: string;

  @Column()
  password!: string;

  @Column({ type: 'enum', enum: Role, default: Role.USER })
  @ApiProperty({ enum: Role, example: Role.USER })
  role!: Role;
}