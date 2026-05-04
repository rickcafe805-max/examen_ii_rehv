import {
  Body, Controller, Delete, Get, Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth, ApiForbiddenResponse, ApiOperation,
  ApiResponse, ApiTags, ApiUnauthorizedResponse, ApiBody, ApiParam,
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
  @ApiOperation({ 
    summary: 'Listar usuarios',
    description: `
**ADMIN** → ve todos los usuarios  
**DEVELOPER** → ve todos los usuarios  
**USER** → solo ve su propio perfil`
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de usuarios',
    schema: {
      example: [
        { id: 'uuid', nombre: 'Administrador', username: 'admin', role: 'ADMIN' },
        { id: 'uuid', nombre: 'Juan Pérez', username: 'juanp', role: 'USER' }
      ]
    }
  })
  @ApiUnauthorizedResponse({ description: 'Token inválido o ausente' })
  findAll(@CurrentUser() user: any) {
    return this.usersService.findAll(user);
  }

  @Post()
  @Roles(Role.DEVELOPER)
  @ApiOperation({ 
    summary: 'Crear usuario',
    description: '**Solo DEVELOPER** puede crear usuarios. El rol asignado será siempre USER.'
  })
  @ApiBody({
    type: CreateUserDto,
    examples: {
      ejemplo: {
        summary: 'Crear usuario nuevo',
        value: {
          nombre: 'María López',
          username: 'marialopez',
          password: 'pass1234'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Usuario creado exitosamente',
    schema: {
      example: { id: 'uuid', nombre: 'María López', username: 'marialopez', role: 'USER' }
    }
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos o username duplicado' })
  @ApiUnauthorizedResponse({ description: 'Token inválido o ausente' })
  @ApiForbiddenResponse({ description: 'Solo DEVELOPER puede crear usuarios' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.DEVELOPER)
  @ApiOperation({ 
    summary: 'Actualizar usuario',
    description: '**Solo DEVELOPER** puede actualizar usuarios. Todos los campos son opcionales.'
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario a actualizar' })
  @ApiBody({
    type: UpdateUserDto,
    examples: {
      ejemplo: {
        summary: 'Actualizar nombre',
        value: { nombre: 'Nuevo Nombre' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Usuario actualizado',
    schema: {
      example: { id: 'uuid', nombre: 'Nuevo Nombre', username: 'marialopez', role: 'USER' }
    }
  })
  @ApiUnauthorizedResponse({ description: 'Token inválido o ausente' })
  @ApiForbiddenResponse({ description: 'Solo DEVELOPER puede actualizar usuarios' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ 
    summary: 'Eliminar usuario',
    description: '**Solo ADMIN** puede eliminar usuarios.'
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario a eliminar' })
  @ApiResponse({ 
    status: 200, 
    description: 'Usuario eliminado',
    schema: { example: { message: 'Usuario eliminado correctamente' } }
  })
  @ApiUnauthorizedResponse({ description: 'Token inválido o ausente' })
  @ApiForbiddenResponse({ description: 'Solo ADMIN puede eliminar usuarios' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Patch(':id/make-admin')
  @Roles(Role.ADMIN)
  @ApiOperation({ 
    summary: 'Promover usuario a ADMIN',
    description: '**Solo ADMIN** puede promover a otro usuario a ADMIN.'
  })
  @ApiParam({ name: 'id', description: 'UUID del usuario a promover' })
  @ApiResponse({ 
    status: 200, 
    description: 'Usuario promovido a ADMIN',
    schema: {
      example: { id: 'uuid', nombre: 'Juan Pérez', username: 'juanp', role: 'ADMIN' }
    }
  })
  @ApiUnauthorizedResponse({ description: 'Token inválido o ausente' })
  @ApiForbiddenResponse({ description: 'Solo ADMIN puede promover usuarios' })
  makeAdmin(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.makeAdmin(id, user);
  }
}