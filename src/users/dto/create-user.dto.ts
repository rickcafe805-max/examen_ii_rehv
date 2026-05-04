import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'María López' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'marialopez' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'pass1234', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;
}