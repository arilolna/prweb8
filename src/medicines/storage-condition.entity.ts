import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MedicineEntity } from './medicine.entity';

@Entity('storage_conditions')
export class StorageConditionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'temperature_range', type: 'varchar', length: 50 })
  temperatureRange: string;

  @Column({ name: 'requires_refrigeration', type: 'boolean', default: false })
  requiresRefrigeration: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  // власник зв'язку 1:1 (містить зовнішній ключ medicine_id)
  @OneToOne(() => MedicineEntity, (medicine) => medicine.storageCondition, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'medicine_id' })
  medicine: MedicineEntity;
}
