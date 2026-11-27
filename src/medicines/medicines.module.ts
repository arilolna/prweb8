import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ManufacturerEntity } from '../manufacturers/manufacturer.entity';
import { ActiveSubstanceEntity } from './active-substance.entity';
import { MedicineEntity } from './medicine.entity';
import { MedicinesController } from './medicines.controller';
import { MedicinesService } from './medicines.service';
import { StorageConditionEntity } from './storage-condition.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MedicineEntity,
      ManufacturerEntity,
      ActiveSubstanceEntity,
      StorageConditionEntity,
    ]),
  ],
  controllers: [MedicinesController],
  providers: [MedicinesService],
  exports: [MedicinesService],
})
export class MedicinesModule {}
