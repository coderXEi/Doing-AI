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
  synchronize: process.env.NODE_ENV === 'development', // 开发环境开启自动同步，生产环境关闭
  dropSchema: false,
  ...dbConfig,
};

export const dataSource = new DataSource(databaseConfig);
