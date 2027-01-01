import { describe, expect, it } from 'vitest'
import {
  summarizeIndividualOccupancy,
  summarizeOccupancy,
} from './individualOccupancy'
import { readAllPages } from './pagination'

const types = [
  { id: 'rooms', enabled: true, inventoryMode: 'individual' },
  { id: 'camping', enabled: true, inventoryMode: 'unlimited' },
  { id: 'disabled', enabled: false, inventoryMode: 'individual' },
] as const

describe('individual occupancy', () => {
  it('derives total, camping, and individual metrics from the same active data', () => {
    const result = summarizeOccupancy(
      types,
      [
        { id: 'room-1', typeId: 'rooms', enabled: true },
        { id: 'room-2', typeId: 'rooms', enabled: true },
      ],
      [
        {
          id: 'reservation-room',
          status: 'checked_in',
          stayId: 'stay-room',
          unitId: 'room-1',
          accommodationTypeId: 'rooms',
        },
        {
          id: 'reservation-camping',
          status: 'checked_in',
          stayId: 'stay-camping',
          unitId: null,
          accommodationTypeId: 'camping',
        },
        {
          id: 'reservation-confirmed',
          status: 'confirmed',
          stayId: null,
          unitId: 'room-2',
          accommodationTypeId: 'rooms',
        },
        {
          id: 'reservation-closed',
          status: 'checked_out',
          stayId: 'stay-closed',
          unitId: 'room-2',
          accommodationTypeId: 'rooms',
        },
      ],
      [
        {
          id: 'stay-room',
          reservationId: 'reservation-room',
          adults: 2,
          children: 1,
          infants: 0,
          hasVehicle: true,
        },
        {
          id: 'stay-camping',
          reservationId: 'reservation-camping',
          adults: 2,
          children: 0,
          infants: 1,
          hasVehicle: false,
        },
        {
          id: 'stay-legacy',
          reservationId: null,
          adults: 1,
          children: 0,
          infants: 0,
          hasVehicle: true,
        },
        {
          id: 'stay-unknown',
          reservationId: 'missing-reservation',
          adults: 9,
          children: 0,
          infants: 0,
          hasVehicle: true,
        },
        {
          id: 'stay-room',
          reservationId: 'reservation-room',
          adults: 99,
          children: 0,
          infants: 0,
          hasVehicle: false,
        },
      ],
    )

    expect(result.total).toEqual({ groups: 4, people: 16, vehicles: 3 })
    expect(result.camping).toEqual({ groups: 2, people: 4, vehicles: 1 })
    expect(result.individual).toEqual({ groups: 1, people: 3, vehicles: 1 })
    expect(result.individualUnits).toMatchObject({
      occupied: 1,
      total: 2,
      unoccupied: 1,
    })
  })

  it('reads every page before calculating the aggregate', async () => {
    const pages: Record<
      number,
      { items: string[]; total: number; pageSize: number }
    > = {
      1: { items: ['room-1'], total: 3, pageSize: 1 },
      2: { items: ['room-2'], total: 3, pageSize: 1 },
      3: { items: ['room-3'], total: 3, pageSize: 1 },
    }

    await expect(readAllPages(async (page) => pages[page]!)).resolves.toEqual([
      'room-1',
      'room-2',
      'room-3',
    ])
  })

  it('counts only unique checked-in units with active linked stays', () => {
    const result = summarizeIndividualOccupancy(
      types,
      [
        { id: 'room-1', typeId: 'rooms', enabled: true },
        { id: 'room-2', typeId: 'rooms', enabled: true },
        { id: 'disabled-room', typeId: 'disabled', enabled: false },
      ],
      [
        {
          status: 'checked_in',
          stayId: 'stay-1',
          unitId: 'room-1',
          accommodationTypeId: 'rooms',
        },
        {
          status: 'checked_in',
          stayId: 'stay-1',
          unitId: 'room-1',
          accommodationTypeId: 'rooms',
        },
        {
          status: 'confirmed',
          stayId: null,
          unitId: 'room-2',
          accommodationTypeId: 'rooms',
        },
        {
          status: 'checked_out',
          stayId: 'stay-closed',
          unitId: 'room-2',
          accommodationTypeId: 'rooms',
        },
        {
          status: 'checked_in',
          stayId: 'stay-camping',
          unitId: null,
          accommodationTypeId: 'camping',
        },
        {
          status: 'checked_in',
          stayId: 'stay-2',
          unitId: 'disabled-room',
          accommodationTypeId: 'disabled',
        },
      ],
      [{ id: 'stay-1' }, { id: 'stay-2' }],
    )

    expect(result).toEqual({ occupied: 2, total: 3, unoccupied: 1 })
  })
})

it('counts stored vehicles in the total and keeps them out of lodging filters', () => {
  const storage = {
    id: 'storage',
    enabled: true,
    inventoryMode: 'individual',
    kind: 'vehicle_storage',
  } as const
  const result = summarizeOccupancy(
    [...types, storage],
    [{ id: 'space', typeId: storage.id, enabled: true }],
    [
      {
        id: 'booking',
        status: 'checked_in',
        stayId: 'vehicle',
        unitId: 'space',
        accommodationTypeId: storage.id,
      },
    ],
    [
      {
        id: 'vehicle',
        kind: 'vehicle_storage',
        reservationId: 'booking',
        adults: 0,
        children: 0,
        infants: 0,
        hasVehicle: true,
      },
      {
        id: 'guest',
        reservationId: null,
        adults: 1,
        children: 0,
        infants: 0,
        hasVehicle: true,
      },
    ],
  )
  expect(result.total).toEqual({ groups: 1, people: 1, vehicles: 2 })
  expect(result.camping).toEqual({ groups: 1, people: 1, vehicles: 1 })
  expect(result.vehicle_storage).toEqual({ groups: 0, people: 0, vehicles: 1 })
  expect(result.individualUnits).toEqual({
    occupied: 0,
    total: 0,
    unoccupied: 0,
  })
})

describe('shared bed occupancy', () => {
  const sharedTypes = [
    { id: 'shared', enabled: true, inventoryMode: 'shared', kind: 'lodging' },
    { id: 'rooms', enabled: true, inventoryMode: 'individual', kind: 'lodging' },
    { id: 'camping', enabled: true, inventoryMode: 'unlimited', kind: 'lodging' },
    { id: 'disabled', enabled: false, inventoryMode: 'shared', kind: 'lodging' },
  ] as const
  const units = [
    { id: 'dorm', typeId: 'shared', enabled: true },
    { id: 'closed-dorm', typeId: 'shared', enabled: false },
    { id: 'disabled-dorm', typeId: 'disabled', enabled: true },
    { id: 'cabin', typeId: 'rooms', enabled: true },
  ]
  const beds = [
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `bed-${i}`,
      unitId: 'dorm',
      enabled: true,
    })),
    { id: 'disabled-bed', unitId: 'dorm', enabled: false },
    { id: 'closed-bed', unitId: 'closed-dorm', enabled: true },
    { id: 'disabled-type-bed', unitId: 'disabled-dorm', enabled: true },
  ]
  const booking = {
    id: 'booking',
    status: 'checked_in',
    stayId: 'stay',
    unitId: 'dorm',
    accommodationTypeId: 'shared',
    allocatedBeds: [
      { id: 'bed-0', name: 'Bed 0' },
      { id: 'bed-1', name: 'Bed 1' },
    ],
  } as const
  const reservation = { ...booking, allocatedBeds: [...booking.allocatedBeds] }
  const stay = {
    id: 'stay',
    reservationId: 'booking',
    adults: 2,
    children: 0,
    infants: 1,
    hasVehicle: true,
    kind: 'lodging',
  } as const

  it('shows 0/10 enabled beds even with no reservations or stays', () => {
    const result = summarizeOccupancy(
      sharedTypes, units.filter((unit) => unit.id !== 'cabin'), [], [], beds,
    )
    expect(result.sharedBeds).toEqual({ occupied: 0, total: 10, unoccupied: 10 })
    expect(result.individualUnits.total).toBe(0)
  })

  it('keeps private units separate and includes shared guests in lodging metrics', () => {
    const result = summarizeOccupancy(
      sharedTypes, units, [reservation, reservation], [stay, stay], beds,
    )
    expect(result.sharedBeds).toEqual({ occupied: 2, total: 10, unoccupied: 8 })
    expect(result.individualUnits).toEqual({ occupied: 0, total: 1, unoccupied: 1 })
    expect(result.individual).toEqual({ groups: 1, people: 3, vehicles: 1 })
    expect(result.camping.groups).toBe(0)
    expect(result.total).toEqual(result.individual)
  })

  it('excludes future reservations and checked-in reservations with no active stay', () => {
    const future = { ...reservation, status: 'confirmed', stayId: null } as const
    for (const result of [
      summarizeOccupancy(sharedTypes, units, [future], [], beds),
      summarizeOccupancy(sharedTypes, units, [reservation], [], beds),
      summarizeOccupancy(sharedTypes, units, [{ ...reservation, status: 'checked_out' }], [stay], beds),
    ]) {
      expect(result.sharedBeds).toEqual({ occupied: 0, total: 10, unoccupied: 10 })
      expect(result.individual.groups).toBe(0)
    }
  })

  it('retains active allocations when a bed or unit is disabled', () => {
    const disabledUnits = units.map((unit) => unit.id === 'dorm' ? { ...unit, enabled: false } : unit)
    const result = summarizeOccupancy(sharedTypes, disabledUnits, [reservation], [stay], beds)
    expect(result.sharedBeds).toEqual({ occupied: 2, total: 2, unoccupied: 0 })
  })
})
