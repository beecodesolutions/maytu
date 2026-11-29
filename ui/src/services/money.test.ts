import { expect, it } from 'vitest'
import { formatMoney, formatMoneyColumns } from './money'

it('conserva pesos completos para CLP, sin dividir por cien', () => {
  expect(formatMoney(485000, 'CLP')).toBe('$485.000')
})

it('interpreta las unidades menores de una moneda con centavos', () => {
  expect(formatMoney(485000, 'MXN')).toBe(
    new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
    }).format(4850),
  )
})

it('cambia formato regional sin cambiar moneda ni unidades menores', () => {
  expect(formatMoney(485000, 'CLP', 'en-US')).toBe(
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'CLP',
    }).format(485000),
  )
})

it('no oculta centavos históricos', () => {
  expect(formatMoney(120050, 'MXN', 'en-US')).toBe('MX$1,200.50')
})

it('separa los centavos sin agregar decimales a los importes enteros', () => {
  expect(formatMoneyColumns(20000, 'CLP', 'es-CL')).toEqual({
    integer: 'CLP\u00a020.000',
    fraction: '',
    suffix: '',
  })
  expect(formatMoneyColumns(123456, 'USD', 'es-CL')).toEqual({
    integer: 'USD\u00a01.234',
    fraction: ',56',
    suffix: '',
  })
})

it('conserva el formato cuando la moneda aparece después del importe', () => {
  const { integer, fraction, suffix } = formatMoneyColumns(
    123456,
    'EUR',
    'es-ES',
  )
  expect(integer + fraction + suffix).toBe(
    formatMoney(123456, 'EUR', 'es-ES', { currencyDisplay: 'code' }),
  )
})
