import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuService } from './menu.service';
import { MenuController } from './menu.controller';
import { MenuItem } from '../../database/entities/menu-item.entity';
import { MenuCategory } from '../../database/entities/menu.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MenuItem, MenuCategory])],
  providers: [MenuService],
  controllers: [MenuController],
  exports: [MenuService],
})
export class MenuModule {}