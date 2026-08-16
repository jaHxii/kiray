import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe, Get, UseGuards, Req, Patch } from '@nestjs/common';
import { User as PrismaUser } from '@prisma/client';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, ChangePasswordDto } from './dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout() {
    return { message: 'Logout successful' };
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
    getProfile(@Req() req: { user: Omit<PrismaUser, 'password'> }) {
    const userFromJwt = req.user;

    if (!userFromJwt) {
      return null;
    }

    const nameParts = userFromJwt.name ? userFromJwt.name.split(' ') : [];
    const derivedFirstName = nameParts[0] || null;
    const derivedLastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : null;

    return {
      id: userFromJwt.id,
      email: userFromJwt.email,
      role: userFromJwt.role.toLowerCase() as 'owner' | 'renter', // Ensure role is lowercase and matches frontend type
      name: userFromJwt.name || null,
      firstName: derivedFirstName,
      lastName: derivedLastName,
      avatarUrl: userFromJwt.avatarUrl || null,
    };
  }

  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MANAGER)
  adminOnly(@Req() req: any) {
    return { message: 'Welcome Admin!', user: req.user };
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async changePassword(
    @Req() req: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const userId = req.user.id;
    await this.authService.changePassword(userId, changePasswordDto);
    return { message: 'Password changed successfully' };
  }
}