import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItem } from '../../database/entities/menu-item.entity';
import { MenuCategory } from '../../database/entities/menu.entity';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
    @InjectRepository(MenuCategory)
    private categoryRepository: Repository<MenuCategory>,
  ) {}

  async getAllCategories() {
    return this.categoryRepository.find({ relations: ['items'] });
  }

  async getAvailableItems(search?: string) {
    const query = this.menuItemRepository.createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .where('item.isAvailable = :isAvailable', { isAvailable: true });

    if (search) {
      query.andWhere('item.name ILIKE :search', { search: `%${search}%` });
    }

    return query.getMany();
  }

  async getItemsByCategory(categoryId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
      relations: ['items'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category.items.filter(item => item.isAvailable);
  }

  async getItemById(itemId: string) {
    const item = await this.menuItemRepository.findOne({
      where: { id: itemId },
      relations: ['category'],
    });

    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    return item;
  }
}