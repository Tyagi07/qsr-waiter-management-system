import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { WaiterService } from './waiter.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Waiter')
@Controller('waiters')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WaiterController {
  constructor(private waiterService: WaiterService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current waiter profile' })
  async getProfile(@Request() req) {
    return this.waiterService.getProfile(req.user.id);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active waiters' })
  async getActiveWaiters() {
    return this.waiterService.getActiveWaiters();
  }

  @Get()
  @ApiOperation({ summary: 'Get all waiters' })
  async getAllWaiters() {
    return this.waiterService.getAllWaiters();
  }
}