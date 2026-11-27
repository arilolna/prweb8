import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddActiveSubstances1795737660000 implements MigrationInterface {
  name = 'AddActiveSubstances1795737660000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "active_substances" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, CONSTRAINT "UQ_f38c0f50e11fbb699bf62da0907" UNIQUE ("name"), CONSTRAINT "PK_4580464e4cc1128ce013322ac19" PRIMARY KEY ("id"))`);
    await queryRunner.query(`CREATE TABLE "medicine_substances" ("medicine_id" uuid NOT NULL, "substance_id" uuid NOT NULL, CONSTRAINT "PK_393f8982ceaec3756035caf8b16" PRIMARY KEY ("medicine_id", "substance_id"))`);
    await queryRunner.query(`CREATE INDEX "IDX_ee00928e53279d9fac47596dca" ON "medicine_substances" ("medicine_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_4ff7c0e88836af44032219032d" ON "medicine_substances" ("substance_id")`);
    await queryRunner.query(`ALTER TABLE "medicine_substances" ADD CONSTRAINT "FK_ee00928e53279d9fac47596dca7" FOREIGN KEY ("medicine_id") REFERENCES "medicines"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    await queryRunner.query(`ALTER TABLE "medicine_substances" ADD CONSTRAINT "FK_4ff7c0e88836af44032219032d7" FOREIGN KEY ("substance_id") REFERENCES "active_substances"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "medicine_substances" DROP CONSTRAINT "FK_4ff7c0e88836af44032219032d7"`);
    await queryRunner.query(`ALTER TABLE "medicine_substances" DROP CONSTRAINT "FK_ee00928e53279d9fac47596dca7"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_4ff7c0e88836af44032219032d"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_ee00928e53279d9fac47596dca"`);
    await queryRunner.query(`DROP TABLE "medicine_substances"`);
    await queryRunner.query(`DROP TABLE "active_substances"`);
  }
}
