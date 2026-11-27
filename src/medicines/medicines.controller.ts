import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreateMedicineDto } from './dto/create-medicine.dto';
import { MedicineEntity } from './medicine.entity';
import { MedicinesService } from './medicines.service';

@Controller('medicines')
export class MedicinesController {
  constructor(private readonly medicinesService: MedicinesService) {}

  @Get()
  findAll(@Query('substance') substance?: string): Promise<MedicineEntity[]> {
    return this.medicinesService.findAll(substance);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<MedicineEntity> {
    return this.medicinesService.findOne(id);
  }

  @Get(':id/aggregate')
  findAggregate(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<MedicineEntity> {
    return this.medicinesService.findAggregate(id);
  }

  @Post()
  create(@Body() dto: CreateMedicineDto): Promise<MedicineEntity> {
    return this.medicinesService.create(dto);
  }

  @Post('transactional')
  createTransactional(@Body() dto: CreateMedicineDto): Promise<MedicineEntity> {
    return this.medicinesService.createTransactional(dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.medicinesService.remove(id);
  }
}
