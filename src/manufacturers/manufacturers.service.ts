import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateManufacturerDto } from './dto/create-manufacturer.dto';
import { ManufacturerEntity } from './manufacturer.entity';

@Injectable()
export class ManufacturersService {
  constructor(
    @InjectRepository(ManufacturerEntity)
    private readonly repo: Repository<ManufacturerEntity>,
  ) {}

  findAll(): Promise<ManufacturerEntity[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  create(dto: CreateManufacturerDto): Promise<ManufacturerEntity> {
    return this.repo.save(
      this.repo.create({ name: dto.name, country: dto.country ?? null }),
    );
  }

  /** Видалення фарм-компанії каскадно видаляє її ліки (onDelete: CASCADE). */
  async remove(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Виробника з ID ${id} не знайдено`);
    }
  }
}
