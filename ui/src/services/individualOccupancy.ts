import type {
  AccommodationType,
  AccommodationUnit,
  ReservationResponse,
  Stay,
} from '@camping/contracts'

export type IndividualOccupancy = {
  occupied: number
  total: number
  unoccupied: number
}

export type OccupancyMetrics = {
  groups: number
  people: number
  vehicles: number
}

export type OccupancySummary = {
  total: OccupancyMetrics
  camping: OccupancyMetrics
  individual: OccupancyMetrics
  vehicle_storage: OccupancyMetrics
  individualUnits: IndividualOccupancy
  sharedBeds: IndividualOccupancy
}

function metrics(
  stays: ReadonlyArray<
    Pick<Stay, 'adults' | 'children' | 'infants' | 'hasVehicle' | 'kind'>
  >,
): OccupancyMetrics {
  const lodging = stays.filter((stay) => stay.kind !== 'vehicle_storage')
  return {
    groups: lodging.length,
    people: lodging.reduce(
      (total, stay) => total + stay.adults + stay.children + stay.infants,
      0,
    ),
    vehicles: stays.filter((stay) => stay.hasVehicle).length,
  }
}

export function summarizeOccupancy(
  types: ReadonlyArray<
    Pick<AccommodationType, 'id' | 'enabled' | 'inventoryMode' | 'kind'>
  >,
  units: ReadonlyArray<Pick<AccommodationUnit, 'id' | 'typeId' | 'enabled'>>,
  reservations: ReadonlyArray<
    Pick<
      ReservationResponse,
      'id' | 'status' | 'stayId' | 'unitId' | 'accommodationTypeId' | 'allocatedBeds'
    >
  >,
  stays: ReadonlyArray<
    Pick<
      Stay,
      | 'id'
      | 'reservationId'
      | 'adults'
      | 'children'
      | 'infants'
      | 'hasVehicle'
      | 'kind'
    >
  >,
  beds: ReadonlyArray<{ id: string; unitId: string; enabled: boolean }> = [],
): OccupancySummary {
  const uniqueStayMap = new Map<string, (typeof stays)[number]>()
  for (const stay of stays) {
    if (!uniqueStayMap.has(stay.id)) uniqueStayMap.set(stay.id, stay)
  }
  const uniqueStays = Array.from(uniqueStayMap.values())
  const lodgedStays = uniqueStays.filter(
    (stay) => stay.kind !== 'vehicle_storage',
  )
  const reservationsById = new Map(
    reservations.map((reservation) => [reservation.id, reservation]),
  )
  const campingStays = lodgedStays.filter((stay) => {
    if (!stay.reservationId) return true
    const reservation = reservationsById.get(stay.reservationId)
    return (
      reservation?.status === 'checked_in' &&
      types.find((type) => type.id === reservation.accommodationTypeId)
        ?.inventoryMode === 'unlimited'
    )
  })
  const individualStays = lodgedStays.filter((stay) => {
    if (!stay.reservationId) return false
    const reservation = reservationsById.get(stay.reservationId)
    const mode = types.find(
      (type) => type.id === reservation?.accommodationTypeId,
    )?.inventoryMode
    return (
      reservation?.status === 'checked_in' &&
      (mode === 'individual' || mode === 'shared')
    )
  })
  return {
    total: metrics(uniqueStays),
    camping: metrics(campingStays),
    individual: metrics(individualStays),
    vehicle_storage: metrics(
      uniqueStays.filter((stay) => stay.kind === 'vehicle_storage'),
    ),
    individualUnits: summarizeIndividualOccupancy(
      types,
      units,
      reservations,
      individualStays,
    ),
    sharedBeds: summarizeSharedBedOccupancy(
      types,
      units,
      beds,
      reservations,
      individualStays,
    ),
  }
}

export function summarizeIndividualOccupancy(
  types: ReadonlyArray<
    Pick<AccommodationType, 'id' | 'enabled' | 'inventoryMode' | 'kind'>
  >,
  units: ReadonlyArray<Pick<AccommodationUnit, 'id' | 'typeId' | 'enabled'>>,
  reservations: ReadonlyArray<
    Pick<
      ReservationResponse,
      'status' | 'stayId' | 'unitId' | 'accommodationTypeId'
    >
  >,
  stays: ReadonlyArray<Pick<Stay, 'id'>>,
): IndividualOccupancy {
  const lodgingTypes = types.filter((type) => type.kind !== 'vehicle_storage')
  const individualTypeIds = new Set(
    lodgingTypes
      .filter((type) => type.inventoryMode === 'individual')
      .map((type) => type.id),
  )
  const enabledTypeIds = new Set(
    lodgingTypes
      .filter((type) => type.enabled && type.inventoryMode === 'individual')
      .map((type) => type.id),
  )
  const activeStayIds = new Set(stays.map((stay) => stay.id))
  const occupiedUnitIds = new Set(
    reservations
      .filter(
        (reservation) =>
          reservation.status === 'checked_in' &&
          reservation.stayId !== null &&
          activeStayIds.has(reservation.stayId) &&
          reservation.unitId !== null &&
          individualTypeIds.has(reservation.accommodationTypeId),
      )
      .map((reservation) => reservation.unitId as string),
  )
  const totalUnitIds = new Set(
    units
      .filter((unit) => unit.enabled && enabledTypeIds.has(unit.typeId))
      .map((unit) => unit.id),
  )
  // Keep active disabled units in the denominator so transient inventory
  // changes cannot report more occupied units than the total.
  for (const unitId of occupiedUnitIds) totalUnitIds.add(unitId)
  return {
    occupied: occupiedUnitIds.size,
    total: totalUnitIds.size,
    unoccupied: Math.max(0, totalUnitIds.size - occupiedUnitIds.size),
  }
}

export function summarizeSharedBedOccupancy(
  types: ReadonlyArray<
    Pick<AccommodationType, 'id' | 'enabled' | 'inventoryMode' | 'kind'>
  >,
  units: ReadonlyArray<Pick<AccommodationUnit, 'id' | 'typeId' | 'enabled'>>,
  beds: ReadonlyArray<{ id: string; unitId: string; enabled: boolean }>,
  reservations: ReadonlyArray<
    Pick<
      ReservationResponse,
      'status' | 'stayId' | 'unitId' | 'accommodationTypeId' | 'allocatedBeds'
    >
  >,
  stays: ReadonlyArray<Pick<Stay, 'id'>>,
): IndividualOccupancy {
  const sharedTypes = types.filter(
    (type) => type.kind !== 'vehicle_storage' && type.inventoryMode === 'shared',
  )
  const sharedTypeIds = new Set(sharedTypes.map((type) => type.id))
  const enabledTypeIds = new Set(
    sharedTypes.filter((type) => type.enabled).map((type) => type.id),
  )
  const enabledUnitIds = new Set(
    units
      .filter((unit) => unit.enabled && enabledTypeIds.has(unit.typeId))
      .map((unit) => unit.id),
  )
  const totalBedIds = new Set(
    beds
      .filter((bed) => bed.enabled && enabledUnitIds.has(bed.unitId))
      .map((bed) => bed.id),
  )
  const activeStayIds = new Set(stays.map((stay) => stay.id))
  const occupiedBedIds = new Set(
    reservations
      .filter(
        (reservation) =>
          reservation.status === 'checked_in' &&
          reservation.stayId !== null &&
          activeStayIds.has(reservation.stayId) &&
          reservation.unitId !== null &&
          sharedTypeIds.has(reservation.accommodationTypeId),
      )
      .flatMap((reservation) =>
        (reservation.allocatedBeds ?? []).map((bed) => bed.id),
      ),
  )
  // As with private units, retain active allocations in the denominator.
  for (const id of occupiedBedIds) totalBedIds.add(id)
  return {
    occupied: occupiedBedIds.size,
    total: totalBedIds.size,
    unoccupied: totalBedIds.size - occupiedBedIds.size,
  }
}
