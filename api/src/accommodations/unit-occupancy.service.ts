import {
  todayInTimezone,
  unitOccupancyQuerySchema,
  unitOccupancyResponseSchema,
  type UnitOccupancyEvent,
  type UnitOccupancyResponse,
} from '@camping/contracts'
import { Injectable } from '@nestjs/common'
import { DataSource, LessThan, MoreThan } from 'typeorm'
import type { AuthContext } from '../auth/auth.types'
import { notFound, zodBadRequest } from '../common/errors'
import { AccommodationBlockEntity } from '../database/entities/accommodation-block.entity'
import { AccommodationUnitEntity } from '../database/entities/accommodation-unit.entity'
import { ReservationEntity } from '../database/entities/reservation.entity'
import { StayEntity } from '../database/entities/stay.entity'
import { reservationViews } from '../reservations/reservation-support'
import { StayService } from '../stays/stay.service'

// Dates in these columns are local calendar dates, including the departure in closure.
const effectiveDeparture = "CAST(stay.closure ->> 'departureDate' AS date)"
const estimatedDeparture =
  'COALESCE(stay.estimatedDeparture, reservation.checkOutDate)'

@Injectable()
export class UnitOccupancyService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly stayService: StayService,
  ) {}

  async read(
    context: AuthContext,
    unitId: string,
    raw: unknown,
  ): Promise<UnitOccupancyResponse> {
    const parsed = unitOccupancyQuerySchema.safeParse(raw)
    if (!parsed.success) throw zodBadRequest(parsed.error)
    const { checkInDate, checkOutDate } = parsed.data
    const { id: campingId, timezone } = context.camping
    const today = todayInTimezone(timezone)
    const tomorrowDate = new Date(`${today}T00:00:00Z`)
    tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1)
    const tomorrow = tomorrowDate.toISOString().slice(0, 10)

    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const unit = await manager.findOneBy(AccommodationUnitEntity, {
        id: unitId,
        campingId,
      })
      if (!unit) throw notFound('Unidad de alojamiento')

      const params = {
        campingId,
        unitId,
        checkInDate,
        checkOutDate,
        today,
        tomorrow,
      }
      const reservations = await manager
        .createQueryBuilder(ReservationEntity, 'reservation')
        .where(
          'reservation.campingId = :campingId AND reservation.unitId = :unitId',
          params,
        )
        .andWhere(
          'reservation.checkInDate < :checkOutDate AND reservation.checkOutDate > :checkInDate',
        )
        .andWhere('reservation.status IN (:...statuses)', {
          statuses: ['confirmed', 'checked_in', 'checked_out'],
        })
        .andWhere((query) => {
          const linked = query
            .subQuery()
            .select('1')
            .from(StayEntity, 'linked')
            .where(
              'linked.campingId = :campingId AND linked.reservationId = reservation.id',
            )
          return `NOT EXISTS ${linked.getQuery()}`
        })
        .getMany()

      const stays = await manager
        .createQueryBuilder(StayEntity, 'stay')
        .innerJoinAndSelect(
          'stay.reservation',
          'reservation',
          'reservation.campingId = :campingId',
        )
        .leftJoinAndSelect('stay.extras', 'extra')
        .leftJoinAndSelect(
          'stay.payments',
          'payment',
          'payment.campingId = :campingId',
        )
        .where(
          'stay.campingId = :campingId AND reservation.unitId = :unitId',
          params,
        )
        .andWhere('stay.arrivalDate < :checkOutDate')
        .andWhere(
          `CASE
            WHEN stay.closedAt IS NOT NULL THEN ${effectiveDeparture}
            WHEN ${estimatedDeparture} < :today
              OR (stay.kind = 'vehicle_storage' AND ${estimatedDeparture} = :today)
              THEN CAST(:tomorrow AS date)
            ELSE ${estimatedDeparture}
          END > GREATEST(CAST(:checkInDate AS date), stay.arrivalDate)`,
        )
        .getMany()

      const blocks = await manager.findBy(AccommodationBlockEntity, {
        campingId,
        unitId,
        checkInDate: LessThan(checkOutDate),
        checkOutDate: MoreThan(checkInDate),
      })

      const events: UnitOccupancyEvent[] = []
      for (const reservation of await reservationViews(
        manager,
        context,
        reservations,
      )) {
        if (
          reservation.status === 'cancelled' ||
          reservation.status === 'no_show'
        )
          continue
        events.push({
          id: reservation.id,
          kind: 'reservation',
          status: reservation.status,
          startDate: reservation.checkInDate,
          endDate: reservation.checkOutDate,
          responsibleName: reservation.responsibleName,
          ...(reservation.kind === 'vehicle_storage'
            ? {
                vehicleLabel: [
                  reservation.licensePlate,
                  reservation.vehicleDescription,
                ]
                  .filter(Boolean)
                  .join(' · '),
              }
            : {}),
          adults: reservation.adults,
          children: reservation.children,
          infants: reservation.infants,
          account: {
            ...reservation.account,
            currency: reservation.priceSnapshot.currency,
          },
        })
      }

      for (const stay of stays) {
        const estimated =
          stay.estimatedDeparture ?? stay.reservation?.checkOutDate
        if (!estimated) continue
        const actual = stay.closure?.departureDate ?? null
        const overdue = !actual && estimated < today
        const storageDueToday =
          !actual && stay.kind === 'vehicle_storage' && estimated === today
        const { totalMinor, paidMinor, balanceMinor } =
          this.stayService.account(stay, timezone)
        events.push({
          id: stay.id,
          kind: 'stay',
          status: actual ? 'closed' : overdue ? 'overdue' : 'active',
          startDate: stay.arrivalDate,
          endDate:
            actual ?? (overdue || storageDueToday ? tomorrow : estimated),
          estimatedDeparture: estimated,
          actualDeparture: actual,
          responsibleName: stay.responsibleName,
          ...(stay.kind === 'vehicle_storage'
            ? {
                vehicleLabel: [stay.licensePlate, stay.vehicleDescription]
                  .filter(Boolean)
                  .join(' · '),
              }
            : {}),
          adults: stay.adults,
          children: stay.children,
          infants: stay.infants,
          account: {
            totalMinor,
            paidMinor,
            balanceMinor,
            currency: stay.currency,
          },
        })
      }

      for (const block of blocks) {
        events.push({
          id: block.id,
          kind: 'block',
          startDate: block.checkInDate,
          endDate: block.checkOutDate,
          reason: block.reason,
        })
      }

      events.sort(
        (a, b) =>
          a.startDate.localeCompare(b.startDate) ||
          a.endDate.localeCompare(b.endDate) ||
          a.kind.localeCompare(b.kind) ||
          a.id.localeCompare(b.id),
      )
      return unitOccupancyResponseSchema.parse({ today, events })
    })
  }
}
