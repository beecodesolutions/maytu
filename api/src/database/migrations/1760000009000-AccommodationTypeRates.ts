import type { MigrationInterface, QueryRunner } from 'typeorm'

export class AccommodationTypeRates1760000009000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      UPDATE camping_private.accommodation_types t
      SET pricing = jsonb_build_object(
        'basis', CASE WHEN t.inventory_mode = 'unlimited' THEN 'per_person' ELSE 'per_unit' END,
        'rates', c.rates,
        'extraPersonRates', '{"adults":0,"children":0,"infants":0}'::jsonb,
        'includedOccupancy', '{"adults":0,"children":0,"infants":0}'::jsonb,
        'petNightlyPriceMinor', 0,
        'weekdays', '[]'::jsonb, 'discounts', '[]'::jsonb)
      FROM camping_private.campings c
      WHERE t.camping_id = c.id AND t.pricing IS NULL
    `)
  }

  async down(): Promise<void> {
    // Keep the migrated rates, which are valid in the preceding schema.
  }
}
