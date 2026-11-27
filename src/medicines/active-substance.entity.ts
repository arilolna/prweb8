import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { MedicineEntity } from './medicine.entity';

@Entity('active_substances')
export class ActiveSubstanceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @ManyToMany(() => MedicineEntity, (medicine) => medicine.activeSubstances)
  medicines: MedicineEntity[];
}
