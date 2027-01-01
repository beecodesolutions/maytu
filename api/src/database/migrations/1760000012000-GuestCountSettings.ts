import type { MigrationInterface, QueryRunner } from 'typeorm'

export class GuestCountSettings1760000012000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE camping_private.campings
        ADD COLUMN separate_infant_count boolean NOT NULL DEFAULT true,
        ADD COLUMN show_pet_count boolean NOT NULL DEFAULT true
    `)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE camping_private.campings
        DROP COLUMN show_pet_count,
        DROP COLUMN separate_infant_count
    `)
  }
}
