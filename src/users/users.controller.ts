import {
  Body, Controller, Delete, Get, Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth, ApiForbiddenResponse, ApiOperation,
  ApiResponse, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios (ADMIN/DEVELOPER: todos | USER: solo el propio)' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios' })
  @ApiUnauthorizedResponse({ description: 'Token inválido o ausente' })
  findAll(@CurrentUser() user: any) {
    return this.usersService.findAll(user);
  }

  @Post()
  @Roles(Role.DEVELOPER)
  @ApiOperation({ summary: 'Crear usuario (solo DEVELOPER)' })
  @ApiResponse({ status: 201, description: 'Usuario creado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o username duplicado' })
  @ApiUnauthorizedResponse({ description: 'Token inválido' })
  @ApiForbiddenResponse({ description: 'Solo DEVELOPER puede crear usuarios' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.DEVELOPER)
  @ApiOperation({ summary: 'Actualizar usuario (solo DEVELOPER)' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado' })
  @ApiUnauthorizedResponse({ description: 'Token inválido' })
  @ApiForbiddenResponse({ description: 'Solo DEVELOPER puede actualizar' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar usuario (solo ADMIN)' })
  @ApiResponse({ status: 200, description: 'Usuario eliminado' })
  @ApiUnauthorizedResponse({ description: 'Token inválido' })
  @ApiForbiddenResponse({ description: 'Solo ADMIN puede eliminar' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Patch(':id/make-admin')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Promover usuario a ADMIN (solo ADMIN)' })
  @ApiResponse({ status: 200, description: 'Usuario promovido a ADMIN' })
  @ApiUnauthorizedResponse({ description: 'Token inválido' })
  @ApiForbiddenResponse({ description: 'Solo ADMIN puede promover' })
  makeAdmin(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.makeAdmin(id, user);
  }
}