export class StorageConditionDto {
  readonly temperatureRange: string;
  readonly requiresRefrigeration?: boolean;
  readonly notes?: string;
}

export class CreateMedicineDto {
  readonly title: string;
  readonly price: number;
  readonly dosageMg: number;
  readonly isPrescriptionRequired?: boolean;
  readonly expirationDate: string; // YYYY-MM-DD
  readonly manufacturerId: string;
  readonly substances?: string[];
  readonly storageCondition?: StorageConditionDto;
}
