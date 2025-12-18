import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Table } from '../../database/entities/table.entity';
import { Waiter } from '../../database/entities/waiter.entity';

@Injectable()
export class TableService {
  constructor(
    @InjectRepository(Table)
    private tableRepository: Repository<Table>,
    @InjectRepository(Waiter)
    private waiterRepository: Repository<Waiter>,
  ) {}

  async getAll(floorId?: string) {
    const query = this.tableRepository.createQueryBuilder('table')
      .leftJoinAndSelect('table.floor', 'floor')
      .leftJoinAndSelect('table.assignedWaiter', 'waiter');

    if (floorId) {
      query.where('table.floorId = :floorId', { floorId });
    }

    return query.getMany();
  }

  async getById(tableId: string) {
    const table = await this.tableRepository.findOne({
      where: { id: tableId },
      relations: ['floor', 'assignedWaiter', 'orders'],
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return table;
  }

  async assignTableToWaiter(tableId: string, waiterId: string) {
    const table = await this.getById(tableId);
    const waiter = await this.waiterRepository.findOne({ where: { id: waiterId } });

    if (!waiter) {
      throw new NotFoundException('Waiter not found');
    }

    if (table.assignedWaiter && table.assignedWaiter.id !== waiterId) {
      throw new BadRequestException('Table already assigned to another waiter');
    }

    table.assignedWaiter = waiter;
    return this.tableRepository.save(table);
  }

  async unassignTable(tableId: string) {
    const table = await this.getById(tableId);
    table.assignedWaiter = null;
    return this.tableRepository.save(table);
  }

  async getAssignedTables(waiterId: string) {
    return this.tableRepository.find({
      where: { assignedWaiter: { id: waiterId } },
      relations: ['floor', 'orders'],
    });
  }

  async updateTableStatus(tableId: string, status: 'vacant' | 'occupied' | 'reserved') {
    const table = await this.getById(tableId);
    table.status = status;
    return this.tableRepository.save(table);
  }
}