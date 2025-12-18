import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrderController {
  constructor(private orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order for assigned table' })
  async createOrder(@Body() createOrderDto: CreateOrderDto, @Request() req) {
    return this.orderService.createOrder(createOrderDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all orders' })
  async getAllOrders() {
    return this.orderService.getAllOrders();
  }

  @Get('waiter/:waiterId')
  @ApiOperation({ summary: 'Get all orders by waiter' })
  @ApiParam({ name: 'waiterId', type: 'string' })
  async getOrdersByWaiter(@Param('waiterId') waiterId: string) {
    return this.orderService.getOrdersByWaiter(waiterId);
  }

  @Get('table/:tableId')
  @ApiOperation({ summary: 'Get order history for a table' })
  @ApiParam({ name: 'tableId', type: 'string' })
  async getOrdersByTable(@Param('tableId') tableId: string) {
    return this.orderService.getOrdersByTable(tableId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details' })
  @ApiParam({ name: 'id', type: 'string' })
  async getOrderById(@Param('id') id: string) {
    return this.orderService.getOrderById(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  @ApiParam({ name: 'id', type: 'string' })
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateOrderStatusDto,
  ) {
    return this.orderService.updateOrderStatus(id, updateDto);
  }
}