import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ 
    summary: 'Registrar nuevo usuario',
    description: 'Crea un nuevo usuario con rol USER automáticamente. No se puede asignar rol en el registro.'
  })
  @ApiBody({
    type: RegisterDto,
    examples: {
      ejemplo: {
        summary: 'Registro de usuario',
        value: {
          nombre: 'Juan Pérez',
          username: 'juanp',
          password: 'password123'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Usuario creado exitosamente',
    schema: {
      example: {
        id: 'uuid-generado',
        nombre: 'Juan Pérez',
        username: 'juanp',
        role: 'USER'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Username ya existe o datos inválidos' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Iniciar sesión',
    description: 'Valida credenciales y retorna un token JWT. Usar el token en el botón Authorize arriba.'
  })
  @ApiBody({
    type: LoginDto,
    examples: {
      admin: {
        summary: 'Login como ADMIN',
        value: { username: 'admin', password: 'admin1234' }
      },
      developer: {
        summary: 'Login como DEVELOPER',
        value: { username: 'developer', password: 'developer1234' }
      },
      user: {
        summary: 'Login como USER',
        value: { username: 'user', password: 'user1234' }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Token JWT generado correctamente',
    schema: {
      example: { access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
    }
  })
  @ApiResponse({ status: 401, description: 'Credenciales inválidas' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}