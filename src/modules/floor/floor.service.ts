import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Floor } from '../../database/entities/floor.entity';

@Injectable()
export class FloorService {
  constructor(
    @InjectRepository(Floor)
    private floorRepository: Repository<Floor>,
  ) {}

  async getAll() {
    return this.floorRepository.find({ relations: ['tables'] });
  }

  async getById(floorId: string) {
    const floor = await this.floorRepository.findOne({
      where: { id: floorId },
      relations: ['tables', 'tables.assignedWaiter'],
    });

    if (!floor) {
      throw new NotFoundException('Floor not found');
    }

    return floor;
  }
}