import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FloorService } from './floor.service';
import { FloorController } from './floor.controller';
import { Floor } from '../../database/entities/floor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Floor])],
  providers: [FloorService],
  controllers: [FloorController],
  exports: [FloorService],
})
export class FloorModule {}