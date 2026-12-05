import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.users.findOne({ where: { email: email.toLowerCase() } });
    // Same error for unknown email and wrong password.
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!user || !ok) throw new UnauthorizedException('ایمیل یا رمز عبور درست نیست.');
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { token, email: user.email };
  }

  async createAdmin(email: string, password: string) {
    const existing = await this.users.findOne({ where: { email: email.toLowerCase() } });
    const passwordHash = await bcrypt.hash(password, 12);
    if (existing) {
      existing.passwordHash = passwordHash;
      return this.users.save(existing);
    }
    return this.users.save(
      this.users.create({ email: email.toLowerCase(), passwordHash, role: 'admin' }),
    );
  }
}
