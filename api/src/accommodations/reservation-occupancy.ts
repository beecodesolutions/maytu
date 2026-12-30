import { todayInTimezone } from '@camping/contracts'
import type { EntityManager } from 'typeorm'
import type { AuthContext } from '../auth/auth.types'

type Camping = Pick<AuthContext['camping'], 'id' | 'timezone'>
type DateRange = { checkInDate: string; checkOutDate: string }

export type ReservationOccupancy = {
  id: string
  accommodation_type_id: string
  unit_id: string | null
  check_in_date: string
  check_out_date: string
  adults: number
  children: number
  infants: number
}

export async function reservationOccupancies(
  manager: EntityManager,
  camping: Camping,
  range: DateRange,
  typeIds: string[],
  unitId?: string,
): Promise<ReservationOccupancy[]> {
  // The occupancy calendar includes tonight for stays whose expected departure has passed.
  return manager.query(
    `SELECT id, accommodation_type_id, unit_id, check_in_date::text,
            check_out_date::text, adults, children, infants
     FROM (
       SELECT r.id, r.accommodation_type_id, r.unit_id, r.check_in_date,
              CASE
                WHEN ((t.inventory_mode = 'individual' AND r.unit_id IS NOT NULL)
                  OR r.kind = 'vehicle_storage') AND s.id IS NOT NULL
                  AND (COALESCE(s.estimated_departure, r.check_out_date) < $5::date
                    OR (r.kind = 'vehicle_storage' AND r.check_out_date = $5::date))
                THEN GREATEST(r.check_out_date, $5::date + 1)
                ELSE r.check_out_date
              END AS check_out_date,
              r.adults, r.children, r.infants
       FROM camping_private.reservations r
       JOIN camping_private.accommodation_types t
         ON t.id = r.accommodation_type_id AND t.camping_id = r.camping_id
       LEFT JOIN camping_private.stays s
         ON s.reservation_id = r.id AND s.camping_id = r.camping_id
         AND s.closed_at IS NULL
       WHERE r.camping_id = $1 AND r.accommodation_type_id = ANY($2::uuid[])
         AND r.check_in_date < $4::date AND r.status IN ('confirmed', 'checked_in')
         AND ($6::uuid IS NULL OR r.unit_id = $6)
     ) occupancy
     WHERE check_out_date > $3::date`,
    [
      camping.id,
      typeIds,
      range.checkInDate,
      range.checkOutDate,
      todayInTimezone(camping.timezone),
      unitId ?? null,
    ],
  )
}
