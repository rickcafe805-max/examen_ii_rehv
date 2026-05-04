// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { User } from './users/entities/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
useFactory: (config: ConfigService) => ({
  type: 'postgres',
  host: config.get('DB_HOST') ?? 'localhost',
  port: parseInt(config.get('DB_PORT') ?? '5432', 10),
  username: config.get('DB_USERNAME') ?? 'postgres',
  password: config.get('DB_PASSWORD') ?? '',
  database: config.get('DB_NAME') ?? 'postgres',
  ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
  entities: [User],
  synchronize: true,
}),
    }),
    AuthModule,
    UsersModule,
  ],
})
export class AppModule {}