import type { MigrationInterface, QueryRunner } from 'typeorm'

export class VehicleStorage1760000010000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      ALTER TABLE camping_private.accommodation_types
        ADD COLUMN kind varchar(16) NOT NULL DEFAULT 'lodging',
        ADD CONSTRAINT accommodation_types_kind_shape CHECK (
          kind = 'lodging' OR (kind = 'vehicle_storage'
            AND inventory_mode IN ('individual', 'unlimited')
            AND pricing IS NOT NULL AND pricing->>'basis' = 'per_unit')
        );
      ALTER TABLE camping_private.reservations
        ADD COLUMN kind varchar(16) NOT NULL DEFAULT 'lodging',
        ADD COLUMN vehicle_description varchar(200) NOT NULL DEFAULT '',
        ADD COLUMN license_plate varchar(40) NOT NULL DEFAULT '',
        DROP CONSTRAINT reservations_people_required,
        ADD CONSTRAINT reservations_people_required CHECK (
          (kind = 'lodging' AND adults + children + infants > 0)
          OR (kind = 'vehicle_storage' AND adults = 0 AND children = 0
            AND infants = 0 AND pets = 0 AND (btrim(vehicle_description) <> '' OR btrim(license_plate) <> '')
            AND (COALESCE(btrim(email), '') <> '' OR COALESCE(btrim(phone), '') <> ''))
        );
      ALTER TABLE camping_private.stays
        ADD COLUMN kind varchar(16) NOT NULL DEFAULT 'lodging',
        DROP CONSTRAINT stays_people_required,
        ADD CONSTRAINT stays_people_required CHECK (
          (kind = 'lodging' AND adults + children + infants > 0)
          OR (kind = 'vehicle_storage' AND adults = 0 AND children = 0 AND infants = 0
            AND pets = 0 AND reservation_id IS NOT NULL AND has_vehicle
            AND (btrim(vehicle_description) <> '' OR btrim(license_plate) <> ''))
        );
    `)
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query(`
      ALTER TABLE camping_private.stays
        DROP CONSTRAINT stays_people_required,
        ADD CONSTRAINT stays_people_required CHECK (adults + children + infants > 0),
        DROP COLUMN kind;
      ALTER TABLE camping_private.reservations
        DROP CONSTRAINT reservations_people_required,
        ADD CONSTRAINT reservations_people_required CHECK (adults + children + infants > 0),
        DROP COLUMN kind, DROP COLUMN vehicle_description, DROP COLUMN license_plate;
      ALTER TABLE camping_private.accommodation_types
        DROP CONSTRAINT accommodation_types_kind_shape, DROP COLUMN kind;
    `)
  }
}
