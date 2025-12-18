import { NestFactory } from "@nestjs/core";
import { AppModule } from "../../app.module";
import * as bcrypt from "bcryptjs";
import { v4 as uuid} from 'uuid';
import { DataSource } from "typeorm";

async function seed(){
    const app = await NestFactory.create(AppModule);
    const dataSource = app.get(DataSource);

    try {
        console.log(" seeding started...\n");

        console.log(' Creating floors...');
        const floorIds: string[] = [];
        for(let i=1; i<=3; i++){
            const floorId = uuid();
            floorIds.push(floorId);
            await dataSource.query(
             `INSERT INTO floors (id, name, "floorNumber", description, "createdAt")
             VALUES ($1, $2, $3, $4, NOW())`,
             [floorId, `Floor ${i}`, i, `level ${i} of the restaurant`],
            );
        }

        console.log('3 floors created\n');

        console.log('Creating waiters...');
        const waiterData = [
            {usernname: 'waiter1', firstName: 'Shyam', lastName: 'Kumar', email: 'shyam@qsr.com'},
            {username: 'waiter2', firstName: 'Anish', lastName: 'Kumar', email: 'anish@qsr.com'},
            {username: 'waiter3', firstName: 'Abhi', lastName: 'Varma', email: 'abhi@qsr.com'},
        ];

        const waiterIds: string[] = [];
        for(const data of waiterData){
            const waiterId = uuid();
            waiterIds.push(waiterId);
            const hashedPassword = await bcrypt.hash('password123', 10);
            await dataSource.query(
                `INSERT INTO waiters (id, username, "firstName", "lastName", email, "passwordHash", "isActive", status, "createdAt", "updatedAt") 
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
                [waiterId, data.username, data.firstName, data.lastName, data.email, hashedPassword, false, 'offline'],
            );
        }
        console.log(' 3 waiters created\n');

        console.log(' Creating tables....');
        let tableCount = 0;
        for (let floorIdx = 0; floorIdx < floorIds.length; floorIdx++) {
         for (let j = 1; j <= 8; j++) {
        const tableId = uuid();
        const capacity = Math.floor(Math.random() * 4) + 4; // 4-8 capacity
        await dataSource.query(
          `INSERT INTO tables (id, "tableNumber", capacity, status, "floorId", "createdAt", "updatedAt") 
           VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
          [tableId, `T${j}`, capacity, 'vacant', floorIds[floorIdx]],
        );
        tableCount++;
      }
    }
    console.log(`${tableCount} tables created\n`);


    console.log('Creating menu categories...');
    const categories = [
      { name: 'Appetizers', description: 'Starters and appetizers' },
      { name: 'Main Course', description: 'Main dishes' },
      { name: 'Desserts', description: 'Sweet treats' },
      { name: 'Beverages', description: 'Drinks' },
      { name: 'Soups', description: 'Hot and cold soups' },
    ];

    const categoryIds: string[] = [];
    for (const cat of categories) {
      const categoryId = uuid();
      categoryIds.push(categoryId);
      await dataSource.query(
        `INSERT INTO menu_categories (id, name, description, "createdAt") 
         VALUES ($1, $2, $3, NOW())`,
        [categoryId, cat.name, cat.description],
      );
    }
    console.log('5 categories created\n');

    console.log('Creating menu items...');
    const menuItems = [
      { name: 'Spring Rolls', price: 5.99, categoryIdx: 0 },
      { name: 'Samosa', price: 4.99, categoryIdx: 0 },
      { name: 'Bruschetta', price: 6.99, categoryIdx: 0 },
      { name: 'Grilled Chicken', price: 14.99, categoryIdx: 1 },
      { name: 'Fish Curry', price: 16.99, categoryIdx: 1 },
      { name: 'Vegetarian Biryani', price: 12.99, categoryIdx: 1 },
      { name: 'Butter Chicken', price: 13.99, categoryIdx: 1 },
      { name: 'Cheesecake', price: 7.99, categoryIdx: 2 },
      { name: 'Ice Cream', price: 5.99, categoryIdx: 2 },
      { name: 'Gulab Jamun', price: 4.99, categoryIdx: 2 },
      { name: 'Coca Cola', price: 2.99, categoryIdx: 3 },
      { name: 'Mango Lassi', price: 3.99, categoryIdx: 3 },
      { name: 'Iced Tea', price: 2.49, categoryIdx: 3 },
      { name: 'Tomato Soup', price: 4.99, categoryIdx: 4 },
      { name: 'Chicken Soup', price: 6.99, categoryIdx: 4 },
    ];

    for (const item of menuItems) {
      const itemId = uuid();
      await dataSource.query(
        `INSERT INTO menu_items (id, name, description, price, "isAvailable", "categoryId", "createdAt") 
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [itemId, item.name, `Delicious ${item.name}`, item.price, true, categoryIds[item.categoryIdx]],
      );
    }
    console.log('15 menu items created\n');

    console.log('Creating sample orders...');
    const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'served'];
    for (let i = 0; i < 5; i++) {
      const orderId = uuid();
      const orderItemId = uuid();
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      const status = statuses[i % statuses.length];
      const waiterIdx = i % waiterIds.length;
      const floorIdx = i % floorIds.length;

    
      const tableResult = await dataSource.query(
        `SELECT id FROM tables WHERE "floorId" = $1 LIMIT 1`,
        [floorIds[floorIdx]],
      );

      if (tableResult.length > 0) {
        const tableId = tableResult[0].id;
        await dataSource.query(
          `INSERT INTO orders (id, "orderNumber", "tableId", "waiterId", status, "totalAmount", "createdAt", "updatedAt") 
           VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
          [orderId, orderNumber, tableId, waiterIds[waiterIdx], status, 29.98],
        );

      
        const itemResult = await dataSource.query(`SELECT id, price FROM menu_items LIMIT 1`);
        if (itemResult.length > 0) {
          await dataSource.query(
            `INSERT INTO order_items (id, "orderId", "menuItemId", quantity, "unitPrice", subtotal) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [orderItemId, orderId, itemResult[0].id, 2, itemResult[0].price, itemResult[0].price * 2],
          );
        }
      }
    }
    console.log('5 sample orders created\n');

    console.log('Seeding completed successfully!\n');
    console.log('Summary:');
    console.log('3 floors');
    console.log('24 tables');
    console.log('5 waiters');
    console.log('5 categories');
    console.log('15 menu items');
    console.log('5 sample orders');
    console.log('Test credentials: waiter1-waiter5 / password123\n');

    process.exit(0);
    } catch (error) {
        console.error(' Seeding failed:', error);
        process.exit(1);
    }
}

seed();