import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ManufacturerEntity } from '../manufacturers/manufacturer.entity';
import { ActiveSubstanceEntity } from './active-substance.entity';
import { StorageConditionEntity } from './storage-condition.entity';

@Entity('medicines')
export class MedicineEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  price: number;

  @Column({ name: 'dosage_mg', type: 'int' })
  dosageMg: number;

  @Column({ name: 'is_prescription_required', type: 'boolean', default: false })
  isPrescriptionRequired: boolean;

  @Column({ name: 'expiration_date', type: 'date' })
  expirationDate: string;

  // M:1 — багато ліків належать одній фарм-компанії
  @ManyToOne(() => ManufacturerEntity, (manufacturer) => manufacturer.medicines, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'manufacturer_id' })
  manufacturer: ManufacturerEntity;

  // M:N — діючі речовини (cascade: нові речовини зберігаються разом з ліками)
  @ManyToMany(() => ActiveSubstanceEntity, (substance) => substance.medicines, {
    cascade: true,
  })
  @JoinTable({
    name: 'medicine_substances',
    joinColumn: { name: 'medicine_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'substance_id', referencedColumnName: 'id' },
  })
  activeSubstances: ActiveSubstanceEntity[];

  // 1:1 — умови зберігання (зовнішній ключ у таблиці storage_conditions)
  @OneToOne(() => StorageConditionEntity, (condition) => condition.medicine)
  storageCondition: StorageConditionEntity;
}
