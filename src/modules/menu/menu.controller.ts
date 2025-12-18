import { Controller, Get, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Menu')
@Controller('menu')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MenuController {
  constructor(private menuService: MenuService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Get all menu categories with items' })
  async getAllCategories() {
    return this.menuService.getAllCategories();
  }

  @Get('available')
  @ApiOperation({ summary: 'Get all available menu items with optional search' })
  async getAvailableItems(@Query('search') search?: string) {
    return this.menuService.getAvailableItems(search);
  }

  @Get('categories/:categoryId')
  @ApiOperation({ summary: 'Get menu items by category' })
  async getItemsByCategory(@Param('categoryId') categoryId: string) {
    return this.menuService.getItemsByCategory(categoryId);
  }

  @Get('items/:itemId')
  @ApiOperation({ summary: 'Get menu item details' })
  async getItemById(@Param('itemId') itemId: string) {
    return this.menuService.getItemById(itemId);
  }
}