import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { MedicineEntity } from '../medicines/medicine.entity';

@Entity('manufacturers')
export class ManufacturerEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string | null;

  @OneToMany(() => MedicineEntity, (medicine) => medicine.manufacturer)
  medicines: MedicineEntity[];
}
