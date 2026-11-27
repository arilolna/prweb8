import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { baseDbOptions } from './database/db.config';
import { ManufacturersModule } from './manufacturers/manufacturers.module';
import { MedicinesModule } from './medicines/medicines.module';

@Module({
  imports: [
    // synchronize: false — схема змінюється лише через міграції
    TypeOrmModule.forRoot({ ...baseDbOptions, autoLoadEntities: true }),
    ManufacturersModule,
    MedicinesModule,
  ],
})
export class AppModule {}
