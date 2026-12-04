import { describe, expect, it } from 'vitest'
import {
  buildAccommodationIdentity,
  indexReservationsById,
} from './services/accommodationIdentity'

const labels = {
  accommodation: 'Alojamiento',
  freeCamping: 'Camping',
  unknownUnit: 'Unidad sin nombre',
}

describe('accommodation identity', () => {
  it('indexes by reservation id even when the linked stay id differs', () => {
    const indexed = indexReservationsById([
      {
        id: 'reservation-123',
        stayId: 'stay-456',
      },
    ])

    expect(indexed.get('reservation-123')?.id).toBe('reservation-123')
    expect(indexed.get('stay-456')).toBeUndefined()
  })

  it('resolves a linked reservation by its reservation id data', () => {
    expect(
      buildAccommodationIdentity({
        reservation: {
          accommodationTypeId: 'room-type',
          unitId: 'room-1',
        },
        typeNames: new Map([['room-type', 'Habitación privada']]),
        typeModes: new Map([['room-type', 'individual']]),
        unitNames: new Map([['room-1', 'Pino 1']]),
        labels,
      }),
    ).toEqual({
      kind: 'individual',
      label: 'Habitación privada · Pino 1',
      compactLabel: 'Pino 1',
    })
  })

  it('shows only the unit when a reservation is listed under its type', () => {
    const typeNames = new Map([['room-type', 'Habitación privada']])
    const unitNames = new Map([['room-1', 'Pino 1']])
    const buildForUnit = (unitId: string | null) =>
      buildAccommodationIdentity({
        reservation: { accommodationTypeId: 'room-type', unitId },
        unitOnly: true,
        typeNames,
        unitNames,
        labels,
      })

    expect(buildForUnit('room-1').label).toBe('Pino 1')
    expect(buildForUnit(null).label).toBe('')
  })

  it('omits a known singleton unit and keeps the type only in the general list', () => {
    const args = {
      reservation: { accommodationTypeId: 'room-type', unitId: 'room-1' },
      showUnit: false,
      typeNames: new Map([['room-type', 'Habitación privada']]),
      unitNames: new Map([['room-1', 'Pino 1']]),
      labels,
    }
    expect(buildAccommodationIdentity(args)).toMatchObject({
      label: 'Habitación privada',
      compactLabel: 'Habitación privada',
    })
    expect(buildAccommodationIdentity({ ...args, unitOnly: true }).label).toBe(
      '',
    )
  })

  it('identifies a shared room before a unit is assigned', () => {
    expect(
      buildAccommodationIdentity({
        reservation: { accommodationTypeId: 'dorm', unitId: null },
        typeModes: new Map([['dorm', 'shared']]),
        labels,
      }).kind,
    ).toBe('shared')
  })

  it('keeps linked camping and unlinked camping distinct from an unknown stay', () => {
    expect(
      buildAccommodationIdentity({
        reservation: {
          accommodationTypeId: 'camp-type',
          unitId: null,
        },
        typeNames: new Map([['camp-type', 'Camping']]),
        typeModes: new Map([['camp-type', 'unlimited']]),
        labels,
      }),
    ).toEqual({
      kind: 'camping',
      label: 'Camping',
      compactLabel: 'Camping',
    })
    expect(
      buildAccommodationIdentity({
        location: 'Pino 1',
        labels,
      }),
    ).toEqual({
      kind: 'camping',
      label: 'Camping · Pino 1',
      compactLabel: 'Pino 1',
    })
    expect(
      buildAccommodationIdentity({ hasReservation: true, labels }),
    ).toEqual({
      kind: 'neutral',
      label: 'Alojamiento',
      compactLabel: 'Unidad sin nombre',
    })
    expect(buildAccommodationIdentity({ labels })).toEqual({
      kind: 'camping',
      label: 'Camping',
      compactLabel: 'Camping',
    })
  })
})
