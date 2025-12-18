import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { FloorService } from './floor.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Floors')
@Controller('floors')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FloorController {
  constructor(private floorService: FloorService) {}

  @Get()
  @ApiOperation({ summary: 'Get all floors with tables' })
  async getAll() {
    return this.floorService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get floor details with all tables' })
  async getById(@Param('id') id: string) {
    return this.floorService.getById(id);
  }
}