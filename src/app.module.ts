import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { Waiter } from './database/entities/waiter.entity';
import { Floor } from './database/entities/floor.entity';
import { Table } from './database/entities/table.entity';
import { MenuCategory } from './database/entities/menu.entity';
import { MenuItem } from './database/entities/menu-item.entity';
import { Order, OrderItem } from './database/entities/order.entity';
import { QRToken } from './database/entities/qr-token.entity';

import { AuthModule } from './modules/auth/auth.module';
import { WaiterModule } from './modules/waiter/waiter.module';
import { FloorModule } from './modules/floor/floor.module';
import { TableModule } from './modules/table/table.module';
import { MenuModule } from './modules/menu/menu.module';
import { OrderModule } from './modules/order/order.module';

import { JwtStrategy } from './common/strategies/jwt.strategy';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'password'),
        database: configService.get('DB_NAME', 'qsr_system'),
        entities: [Waiter, Floor, Table, MenuCategory, MenuItem, Order, OrderItem, QRToken],
        synchronize: false,
        logging: configService.get('NODE_ENV') === 'development',
        migrationsRun: false,
      }),
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET', 'your-secret-key'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRATION', '3600s') },
      }),
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    AuthModule,
    WaiterModule,
    FloorModule,
    TableModule,
    MenuModule,
    OrderModule,
  ],
  controllers: [AppController],
  providers: [AppService, JwtStrategy],
})
export class AppModule {}