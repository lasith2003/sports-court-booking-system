import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

// Safe user type — never includes password
export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
};

const SELECT_SAFE_USER = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  // password: false — deliberately excluded
  // refreshToken: false — deliberately excluded
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findMe(userId: string): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: SELECT_SAFE_USER,
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAll(): Promise<SafeUser[]> {
    return this.prisma.user.findMany({
      select: SELECT_SAFE_USER,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: SELECT_SAFE_USER,
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string) {
    // Returns full user including password — for internal auth use ONLY
    return this.prisma.user.findUnique({ where: { email } });
  }

  async updateRole(id: string, role: Role): Promise<SafeUser> {
    await this.findById(id); // throws 404 if not found
    return this.prisma.user.update({
      where: { id },
      data: { role },
      select: SELECT_SAFE_USER,
    });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<SafeUser> {
    await this.findById(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name },
      select: SELECT_SAFE_USER,
    });
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isMatch = await bcrypt.compare(dto.currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Current password does not match');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { message: 'Password changed successfully' };
  }
}
