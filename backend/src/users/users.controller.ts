import { Controller, Param, UseInterceptors, UploadedFile, UseGuards, Req, Get, ForbiddenException, InternalServerErrorException, BadRequestException, NotFoundException, Patch, Body, UsePipes, ValidationPipe } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { promises as fs } from 'fs';
import { UpdateProfileDto } from './dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me/avatar')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: './uploads/avatars',

        filename: (req, file, cb) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/i)) {
          return cb(new BadRequestException('Only image files (jpg, jpeg, png, gif) are allowed!'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 1024 * 1024 * 5,
      },
    }),
  )
  async uploadMyAvatar(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const userId = req.user.id;
    if (!userId) {
      throw new ForbiddenException('User ID not found in token.');
    }

    if (!file) {
      throw new BadRequestException('File upload failed or no file provided.');
    }

    const avatarUrl = `/uploads/avatars/${file.filename}`;
    
    try {
      const updatedUser = await this.usersService.updateAvatar(userId, avatarUrl);
      return { user: updatedUser };
    } catch (error) {
      if (file && file.path) {
        try {
          await fs.unlink(file.path);
        } catch (err) {
          console.error(`Failed to delete orphaned file: ${file.path}`, err);
        }
      }

      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      console.error('Error during avatar update:', error);
      throw new InternalServerErrorException('An error occurred while updating the avatar.');
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getUserProfile(@Param('id') userId: string) {
    return this.usersService.getUserById(userId);
  }

  @Patch('me/profile')
  @UseGuards(JwtAuthGuard)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, skipMissingProperties: true }))
  async updateMyProfile(
    @Req() req: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const userId = req.user.id;
    if (!userId) {
      throw new ForbiddenException('User ID not found in token.');
    }
    try {
      const updatedUser = await this.usersService.updateUserProfile(userId, updateProfileDto);
      return { message: 'Profile updated successfully', user: updatedUser };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error updating profile:', error);
      throw new InternalServerErrorException('Failed to update profile.');
    }
  }
}
