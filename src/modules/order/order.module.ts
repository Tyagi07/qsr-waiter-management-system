import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { Order, OrderItem } from '../../database/entities/order.entity';
import { Table } from '../../database/entities/table.entity';
import { MenuItem } from '../../database/entities/menu-item.entity';
import { Waiter } from '../../database/entities/waiter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Table, MenuItem, Waiter])],
  providers: [OrderService],
  controllers: [OrderController],
  exports: [OrderService],
})
export class OrderModule {}