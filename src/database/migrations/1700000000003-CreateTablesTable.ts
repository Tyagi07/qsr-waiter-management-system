import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateTablesTable1700000000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'tables',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
          },
          {
            name: 'tableNumber',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'capacity',
            type: 'integer',
          },
          {
            name: 'status',
            type: 'varchar',
            length: '50',
            default: "'vacant'",
          },
          {
            name: 'floorId',
            type: 'uuid',
          },
          {
            name: 'assignedWaiterId',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
    );

    await queryRunner.createForeignKey(
      'tables',
      new TableForeignKey({
        columnNames: ['floorId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'floors',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'tables',
      new TableForeignKey({
        columnNames: ['assignedWaiterId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'waiters',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('tables');
  }
}