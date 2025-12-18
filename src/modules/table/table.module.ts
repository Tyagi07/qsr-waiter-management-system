import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TableService } from './table.service';
import { TableController } from './table.controller';
import { Table } from '../../database/entities/table.entity';
import { Waiter } from '../../database/entities/waiter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Table, Waiter])],
  providers: [TableService],
  controllers: [TableController],
  exports: [TableService],
})
export class TableModule {}