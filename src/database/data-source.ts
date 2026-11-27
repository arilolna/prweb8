import { DataSource } from 'typeorm';
import { baseDbOptions } from './db.config';

export default new DataSource({
  ...baseDbOptions,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
});
