import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Waiter } from '../../database/entities/waiter.entity';

@Injectable()
export class WaiterService {
  constructor(
    @InjectRepository(Waiter)
    private waiterRepository: Repository<Waiter>,
  ) {}

  async getProfile(waiterId: string) {
    const waiter = await this.waiterRepository.findOne({
      where: { id: waiterId },
      relations: ['assignedTables'],
    });

    if (!waiter) {
      throw new NotFoundException('Waiter not found');
    }

    const { passwordHash, ...waiterData } = waiter;
    return waiterData;
  }

  async getActiveWaiters() {
    return this.waiterRepository.find({
      where: { isActive: true },
      select: ['id', 'username', 'firstName', 'lastName', 'status', 'email'],
    });
  }

  async getAllWaiters() {
    return this.waiterRepository.find({
      select: ['id', 'username', 'firstName', 'lastName', 'status', 'email', 'isActive'],
    });
  }
}