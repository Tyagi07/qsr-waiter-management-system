import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderItem } from '../../database/entities/order.entity';
import { Table } from '../../database/entities/table.entity';
import { MenuItem } from '../../database/entities/menu-item.entity';
import { Waiter } from '../../database/entities/waiter.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'cancelled';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Table)
    private tableRepository: Repository<Table>,
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
    @InjectRepository(Waiter)
    private waiterRepository: Repository<Waiter>,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto, waiterId: string) {
    const { tableId, items, specialInstructions } = createOrderDto;

    
    const table = await this.tableRepository.findOne({
      where: { id: tableId },
      relations: ['assignedWaiter'],
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    if (!table.assignedWaiter || table.assignedWaiter.id !== waiterId) {
      throw new BadRequestException('You are not assigned to this table');
    }

    
    let totalAmount = 0;
    const orderItems: OrderItem[] = [];

    for (const item of items) {
      const menuItem = await this.menuItemRepository.findOne({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new NotFoundException(`Menu item ${item.menuItemId} not found`);
      }

      if (!menuItem.isAvailable) {
        throw new BadRequestException(`Menu item ${menuItem.name} is not available`);
      }

      if (item.quantity <= 0) {
        throw new BadRequestException('Quantity must be greater than 0');
      }

      const subtotal = Number(menuItem.price) * item.quantity;
      totalAmount += subtotal;

      const orderItem = this.orderItemRepository.create({
        menuItem,
        quantity: item.quantity,
        unitPrice: menuItem.price,
        instructions: item.instructions || '',
        subtotal,
      });

      orderItems.push(orderItem);
    }

    if (orderItems.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const order = this.orderRepository.create({
      orderNumber,
      table,
      waiter: { id: waiterId },
      items: orderItems,
      totalAmount,
      specialInstructions,
      status: 'pending' as OrderStatus,
    });

    const savedOrder = await this.orderRepository.save(order);

    
    await this.tableRepository.update(tableId, { status: 'occupied' });

    return this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['table', 'table.floor', 'waiter', 'items', 'items.menuItem', 'items.menuItem.category'],
    });
  }

  async getOrdersByTable(tableId: string) {
    const table = await this.tableRepository.findOne({ where: { id: tableId } });
    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return this.orderRepository.find({
      where: { table: { id: tableId } },
      relations: ['items', 'items.menuItem', 'items.menuItem.category', 'waiter'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrdersByWaiter(waiterId: string) {
    const waiter = await this.waiterRepository.findOne({ where: { id: waiterId } });
    if (!waiter) {
      throw new NotFoundException('Waiter not found');
    }

    return this.orderRepository.find({
      where: { waiter: { id: waiterId } },
      relations: ['table', 'table.floor', 'items', 'items.menuItem', 'items.menuItem.category'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderById(orderId: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['table', 'table.floor', 'waiter', 'items', 'items.menuItem', 'items.menuItem.category'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(orderId: string, updateDto: UpdateOrderStatusDto) {
    const order = await this.getOrderById(orderId);

    
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready'],
      ready: ['served'],
      served: [],
      cancelled: [],
    };

    const currentStatus = order.status as OrderStatus;
    const newStatus = updateDto.status as OrderStatus;

    
    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}`,
      );
    }

    order.status = newStatus;

    
    if (newStatus === 'served') {
      await this.tableRepository.update(order.table.id, { status: 'vacant' });
    }

    return this.orderRepository.save(order);
  }

  async getAllOrders() {
    return this.orderRepository.find({
      relations: ['table', 'table.floor', 'waiter', 'items', 'items.menuItem'],
      order: { createdAt: 'DESC' },
    });
  }
}