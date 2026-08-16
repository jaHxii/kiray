import { Injectable, UnauthorizedException, ConflictException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '@prisma/client';
import { LoginDto, RegisterDto, ChangePasswordDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ accessToken: string }> {
    const { email, password, name, role } = registerDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      const user = await this.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role: role || UserRole.RENTER,
        },
      });

      const payload = { email: user.email, sub: user.id, role: user.role };
      return {
        accessToken: this.jwtService.sign(payload),
      };
    } catch (error) {
      throw new InternalServerErrorException('Could not create user');
    }
  }

  async login(loginDto: LoginDto): Promise<{ accessToken: string; user: any }> {
    const { email, password } = loginDto;
    const userFromDb = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!userFromDb) {
      throw new UnauthorizedException('Invalid credentials - user not found');
    }

    const isPasswordMatching = await bcrypt.compare(password, userFromDb.password);

    if (!isPasswordMatching) {
      throw new UnauthorizedException('Invalid credentials - password mismatch');
    }

    const payload = { email: userFromDb.email, sub: userFromDb.id, role: userFromDb.role };
    const accessToken = this.jwtService.sign(payload);

    const nameParts = userFromDb.name ? userFromDb.name.split(' ') : [];
    const derivedFirstName = nameParts[0] || null;
    const derivedLastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : null;

    const userForFrontend = {
      id: userFromDb.id,
      email: userFromDb.email,
      role: userFromDb.role,
      firstName: derivedFirstName,
      lastName: derivedLastName,
      name: userFromDb.name || null,
      avatarUrl: userFromDb.avatarUrl || null,
    };
    
    return {
      accessToken: accessToken,
      user: userForFrontend,
    };
  }

    async validateUser(payload: { sub: string; email: string; role: UserRole }): Promise<Omit<User, 'password'> | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return user;
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<void> {
    const { currentPassword, newPassword } = changePasswordDto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordMatching = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordMatching) {
      throw new UnauthorizedException('Invalid current password');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });
  }
}