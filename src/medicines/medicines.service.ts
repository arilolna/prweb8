import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { ManufacturerEntity } from '../manufacturers/manufacturer.entity';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { ActiveSubstanceEntity } from './active-substance.entity';
import { MedicineEntity } from './medicine.entity';
import { StorageConditionEntity } from './storage-condition.entity';

const FULL_RELATIONS = ['manufacturer', 'activeSubstances', 'storageCondition'];
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class MedicinesService {
  constructor(
    @InjectRepository(MedicineEntity)
    private readonly medicineRepo: Repository<MedicineEntity>,
    private readonly dataSource: DataSource,
  ) {}

  /** Список ліків; фільтр за назвою діючої речовини через QueryBuilder. */
  findAll(substance?: string): Promise<MedicineEntity[]> {
    const qb = this.medicineRepo
      .createQueryBuilder('medicine')
      .leftJoinAndSelect('medicine.manufacturer', 'manufacturer');

    if (substance) {
      // innerJoin залишає лише ліки з потрібною речовиною
      qb.innerJoinAndSelect('medicine.activeSubstances', 'substance').where(
        'substance.name ILIKE :substance',
        { substance },
      );
    } else {
      qb.leftJoinAndSelect('medicine.activeSubstances', 'substance');
    }
    return qb.orderBy('medicine.title', 'ASC').getMany();
  }

  /** Отримання за ID із завантаженням пов'язаних об'єктів (relations). */
  async findOne(id: string): Promise<MedicineEntity> {
    const medicine = await this.medicineRepo.findOne({
      where: { id },
      relations: FULL_RELATIONS,
    });
    if (!medicine) {
      throw new NotFoundException(`Ліки з ID ${id} не знайдено`);
    }
    return medicine;
  }

  /** Повний агрегат: 1:M (manufacturer), M:N (activeSubstances), 1:1 (storageCondition). */
  async findAggregate(id: string): Promise<MedicineEntity> {
    const medicine = await this.medicineRepo
      .createQueryBuilder('medicine')
      .leftJoinAndSelect('medicine.manufacturer', 'manufacturer')
      .leftJoinAndSelect('medicine.activeSubstances', 'substance')
      .leftJoinAndSelect('medicine.storageCondition', 'storage')
      .where('medicine.id = :id', { id })
      .getOne();
    if (!medicine) {
      throw new NotFoundException(`Ліки з ID ${id} не знайдено`);
    }
    return medicine;
  }

  /** Просте створення: нові діючі речовини зберігаються каскадом (cascade: true). */
  async create(dto: CreateMedicineDto): Promise<MedicineEntity> {
    const manager = this.dataSource.manager;
    await this.assertManufacturer(manager, dto.manufacturerId);
    const substances = await this.resolveSubstances(manager, dto.substances);

    const saved = await this.medicineRepo.save(
      this.medicineRepo.create({
        title: dto.title,
        price: dto.price,
        dosageMg: dto.dosageMg,
        isPrescriptionRequired: dto.isPrescriptionRequired ?? false,
        expirationDate: dto.expirationDate,
        manufacturer: { id: dto.manufacturerId },
        activeSubstances: substances,
      }),
    );
    if (dto.storageCondition) {
      await manager.save(
        manager.create(StorageConditionEntity, {
          ...dto.storageCondition,
          medicine: saved,
        }),
      );
    }
    return this.findOne(saved.id);
  }

  /**
   * Атомарне створення агрегата: ліки + умови зберігання + діючі речовини
   * в одній транзакції. Помилка після часткового збереження відкочує все.
   */
  createTransactional(dto: CreateMedicineDto): Promise<MedicineEntity> {
    return this.dataSource.transaction(async (manager) => {
      const manufacturer = await this.assertManufacturer(
        manager,
        dto.manufacturerId,
      );
      const substances = await this.resolveSubstances(manager, dto.substances);

      // 1. Збереження ліків (разом із новими речовинами та зв'язками M:N)
      const saved = await manager.save(
        manager.create(MedicineEntity, {
          title: dto.title,
          price: dto.price,
          dosageMg: dto.dosageMg,
          isPrescriptionRequired: dto.isPrescriptionRequired ?? false,
          expirationDate: dto.expirationDate,
          manufacturer,
          activeSubstances: substances,
        }),
      );

      // 2. Збереження пов'язаних умов зберігання (1:1)
      if (dto.storageCondition) {
        await manager.save(
          manager.create(StorageConditionEntity, {
            ...dto.storageCondition,
            medicine: saved,
          }),
        );
      }

      // 3. Бізнес-валідація ПІСЛЯ часткового збереження — імітація збою
      if (dto.price < 0) {
        throw new BadRequestException(
          "Ціна не може бути від'ємною. Транзакцію відкочено.",
        );
      }

      return manager.findOneOrFail(MedicineEntity, {
        where: { id: saved.id },
        relations: FULL_RELATIONS,
      });
    });
  }

  async remove(id: string): Promise<void> {
    const result = await this.medicineRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Ліки з ID ${id} не знайдено`);
    }
  }

  private async assertManufacturer(
    manager: EntityManager,
    manufacturerId: string,
  ): Promise<ManufacturerEntity> {
    if (!UUID_RE.test(manufacturerId ?? '')) {
      throw new BadRequestException('manufacturerId має бути UUID');
    }
    const manufacturer = await manager.findOneBy(ManufacturerEntity, {
      id: manufacturerId,
    });
    if (!manufacturer) {
      throw new NotFoundException(
        `Виробника з ID ${manufacturerId} не знайдено`,
      );
    }
    return manufacturer;
  }

  /** Існуючі речовини беруться з БД, відсутні — створюються (збережуться каскадом). */
  private async resolveSubstances(
    manager: EntityManager,
    names: string[] = [],
  ): Promise<ActiveSubstanceEntity[]> {
    const unique = [...new Set(names.map((n) => n.trim()).filter(Boolean))];
    if (unique.length === 0) return [];
    const existing = await manager.find(ActiveSubstanceEntity, {
      where: { name: In(unique) },
    });
    const known = new Set(existing.map((s) => s.name));
    const created = unique
      .filter((name) => !known.has(name))
      .map((name) => manager.create(ActiveSubstanceEntity, { name }));
    return [...existing, ...created];
  }
}
