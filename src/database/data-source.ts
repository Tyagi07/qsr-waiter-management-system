import { DataSource } from 'typeorm';
import { Waiter } from './entities/waiter.entity';
import { Floor } from './entities/floor.entity';
import { Table } from './entities/table.entity';
import { MenuCategory } from './entities/menu.entity';
import { MenuItem } from './entities/menu-item.entity';
import { Order, OrderItem } from './entities/order.entity';
import { QRToken } from './entities/qr-token.entity';

import { CreateWaitersTable1700000000001 } from './migrations/1700000000001-CreateWaitersTable';
import { CreateFloorsTable1700000000002 } from './migrations/1700000000002-CreateFloorsTable';
import { CreateTablesTable1700000000003 } from './migrations/1700000000003-CreateTablesTable';
import { CreateMenuTables1700000000004 } from './migrations/1700000000004-CreateMenuTablesTable';
import { CreateOrderTables1700000000005} from './migrations/1700000000005-CreateOrderTables';
import { CreateQRTokensTable1700000000006 } from './migrations/1700000000006-CreateQRTokensTable';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT!) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'qsr_system',
  entities: [Waiter, Floor, Table, MenuCategory, MenuItem, Order, OrderItem, QRToken],
  migrations: [
    CreateWaitersTable1700000000001,
    CreateFloorsTable1700000000002,
    CreateTablesTable1700000000003,
    CreateMenuTables1700000000004,
    CreateOrderTables1700000000005,
    CreateQRTokensTable1700000000006,
  ],
  synchronize: false,
  logging: true,
});