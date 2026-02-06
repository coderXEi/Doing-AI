import { DataSource, DataSourceOptions } from 'typeorm';
import { join } from 'node:path';
import configuration from '../config/index';

const config = configuration();
const dbConfig = config.db.postgres;

export const databaseConfig: DataSourceOptions = {
  type: 'postgres',
  host: dbConfig.host,
  username: dbConfig.username,
  password: dbConfig.password,
  database: dbConfig.database,
  port: dbConfig.port,
  autoLoadEntities: true,
  keepConnectionAlive: true,
  timezone: '+08:00',
  entities: [join(__dirname, '../**/*.entity{.ts,.js}')],
  // migrations: [join(__dirname, './migrations/**/*{.ts,.js}')],
  synchronize: false, // 显式设置为 false
  dropSchema: false,
  ...dbConfig,
};

export const dataSource = new DataSource(databaseConfig);
