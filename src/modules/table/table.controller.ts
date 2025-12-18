import { Controller, Get, Patch, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { TableService } from './table.service';
import { AssignTableDto } from './dto/assign-table.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Tables')
@Controller('tables')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TableController {
  constructor(private tableService: TableService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tables (optionally filtered by floor)' })
  async getAll(@Query('floorId') floorId?: string) {
    return this.tableService.getAll(floorId);
  }

  @Get('assigned')
  @ApiOperation({ summary: 'Get tables assigned to current waiter' })
  async getAssignedTables(@Request() req) {
    return this.tableService.getAssignedTables(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get table details' })
  @ApiParam({ name: 'id', type: 'string' })
  async getById(@Param('id') id: string) {
    return this.tableService.getById(id);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign table to waiter' })
  @ApiParam({ name: 'id', type: 'string' })
  async assignTableToWaiter(
    @Param('id') id: string,
    @Body() assignDto: AssignTableDto,
  ) {
    return this.tableService.assignTableToWaiter(id, assignDto.waiterId);
  }

  @Patch(':id/unassign')
  @ApiOperation({ summary: 'Unassign table from waiter' })
  @ApiParam({ name: 'id', type: 'string' })
  async unassignTable(@Param('id') id: string) {
    return this.tableService.unassignTable(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update table status' })
  @ApiParam({ name: 'id', type: 'string' })
  async updateTableStatus(
    @Param('id') id: string,
    @Body('status') status: 'vacant' | 'occupied' | 'reserved',
  ) {
    return this.tableService.updateTableStatus(id, status);
  }
}