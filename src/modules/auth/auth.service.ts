import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { Waiter } from '../../database/entities/waiter.entity';
import { QRToken } from '../../database/entities/qr-token.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Waiter)
    private waiterRepository: Repository<Waiter>,
    @InjectRepository(QRToken)
    private qrTokenRepository: Repository<QRToken>,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    const waiter = await this.waiterRepository.findOne({ where: { username } });
    if (!waiter) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, waiter.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = this.jwtService.sign({
      id: waiter.id,
      username: waiter.username,
      email: waiter.email,
    });

    await this.waiterRepository.update(waiter.id, { isActive: true, status: 'online' });

    return {
      accessToken,
      waiter: {
        id: waiter.id,
        username: waiter.username,
        firstName: waiter.firstName,
        lastName: waiter.lastName,
        email: waiter.email,
      },
    };
  }

  async generateQRToken(waiterId: string) {
    const token = uuid();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const qrToken = this.qrTokenRepository.create({
      token,
      waiter: { id: waiterId },
      expiresAt,
    });

    await this.qrTokenRepository.save(qrToken);
    return { token, expiresAt };
  }

  async validateQRToken(token: string) {
    const qrToken = await this.qrTokenRepository.findOne({
      where: { token },
      relations: ['waiter'],
    });

    if (!qrToken) {
      throw new BadRequestException('Invalid QR token');
    }

    if (qrToken.expiresAt < new Date()) {
      throw new BadRequestException('QR token expired');
    }

    if (qrToken.isUsed) {
      throw new BadRequestException('QR token already used');
    }

    qrToken.isUsed = true;
    qrToken.usedAt = new Date();
    await this.qrTokenRepository.save(qrToken);

    const accessToken = this.jwtService.sign({
      id: qrToken.waiter.id,
      username: qrToken.waiter.username,
    });

    return {
      accessToken,
      waiter: qrToken.waiter,
    };
  }

  async logout(waiterId: string) {
    await this.waiterRepository.update(waiterId, { isActive: false, status: 'offline' });
    return { message: 'Logout successful' };
  }
}