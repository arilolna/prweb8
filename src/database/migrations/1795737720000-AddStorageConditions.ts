import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStorageConditions1795737720000 implements MigrationInterface {
  name = 'AddStorageConditions1795737720000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "storage_conditions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "temperature_range" character varying(50) NOT NULL, "requires_refrigeration" boolean NOT NULL DEFAULT false, "notes" text, "medicine_id" uuid NOT NULL, CONSTRAINT "REL_c60e2cae5a8542a4af6716488e" UNIQUE ("medicine_id"), CONSTRAINT "PK_98a635e781d87e57579c533fb0b" PRIMARY KEY ("id"))`);
    await queryRunner.query(`ALTER TABLE "storage_conditions" ADD CONSTRAINT "FK_c60e2cae5a8542a4af6716488ea" FOREIGN KEY ("medicine_id") REFERENCES "medicines"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "storage_conditions" DROP CONSTRAINT "FK_c60e2cae5a8542a4af6716488ea"`);
    await queryRunner.query(`DROP TABLE "storage_conditions"`);
  }
}
