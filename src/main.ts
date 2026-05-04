import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User, Role } from './users/entities/user.entity';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validaciones globales
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('API REST Segura')
    .setDescription('API de gestión de usuarios con autenticación JWT y roles')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Registro e inicio de sesión')
    .addTag('Users', 'Gestión de usuarios (protegida por roles)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

 // Seed: crear usuarios iniciales si no existen
  const userRepo = app.get(getRepositoryToken(User));

  const adminExists = await userRepo.findOneBy({ username: 'admin' });
  if (!adminExists) {
    const hashed = await bcrypt.hash('admin1234', 10);
    const admin = userRepo.create({
      nombre: 'Administrador',
      username: 'admin',
      password: hashed,
      role: Role.ADMIN,
    });
    await userRepo.save(admin);
    console.log('Usuario admin creado');
  }

  const devExists = await userRepo.findOneBy({ username: 'developer' });
  if (!devExists) {
    const hashed = await bcrypt.hash('developer1234', 10);
    const dev = userRepo.create({
      nombre: 'Developer',
      username: 'developer',
      password: hashed,
      role: Role.DEVELOPER,
    });
    await userRepo.save(dev);
    console.log(' Usuario developer creado');
  }

  const userExists = await userRepo.findOneBy({ username: 'user' });
  if (!userExists) {
    const hashed = await bcrypt.hash('user1234', 10);
    const user = userRepo.create({
      nombre: 'Usuario Normal',
      username: 'user',
      password: hashed,
      role: Role.USER,
    });
    await userRepo.save(user);
    console.log('Usuario user creado');
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API corriendo en http://localhost:${port}`);
  console.log(`Swagger en http://localhost:${port}/api`);
}
bootstrap();