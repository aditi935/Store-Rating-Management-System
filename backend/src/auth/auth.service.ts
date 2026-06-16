import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Role } from '../common/roles';
import { User } from '../users/user.entity';
import { LoginDto, SignupDto, UpdatePasswordDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.users.findOne({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already exists');
    const user = this.users.create({
      name: dto.name,
      email: dto.email,
      address: dto.address,
      role: Role.USER,
      passwordHash: await bcrypt.hash(dto.password, 10),
    });
    await this.users.save(user);
    return this.issueToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issueToken(user);
  }

  async updatePassword(userId: string, dto: UpdatePasswordDto) {
    const user = await this.users.findOneByOrFail({ id: userId });
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
      throw new BadRequestException('Current password is incorrect');
    }
    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.users.save(user);
    return { message: 'Password updated' };
  }

  issueToken(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwt.sign(payload),
      user: this.toPublicUser(user),
    };
  }

  toPublicUser(user: User) {
    return { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role };
  }
}
