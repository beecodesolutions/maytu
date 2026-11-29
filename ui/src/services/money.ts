function moneyFormatter(
  amountMinor: number,
  currency: string,
  locale: string,
  currencyDisplay?: 'code',
) {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  })
  const decimals = formatter.resolvedOptions().maximumFractionDigits ?? 0
  // Whole amounts have no artificial cents; historical fractions remain exact.
  const whole = amountMinor % 10 ** decimals === 0
  const amountFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay,
    minimumFractionDigits: whole ? 0 : decimals,
    maximumFractionDigits: decimals,
  })
  return { formatter: amountFormatter, amount: amountMinor / 10 ** decimals }
}

export function formatMoney(
  amountMinor: number,
  currency: string,
  locale = 'es-CL',
  options: { hideCurrency?: boolean; currencyDisplay?: 'code' } = {},
): string {
  if (!Number.isSafeInteger(amountMinor)) return '—'
  const { formatter: amountFormatter, amount } = moneyFormatter(
    amountMinor,
    currency,
    locale,
    options.currencyDisplay,
  )
  return options.hideCurrency
    ? amountFormatter
        .formatToParts(amount)
        .filter((part) => part.type !== 'currency')
        .map((part) => part.value)
        .join('')
        .trim()
    : amountFormatter.format(amount)
}

export function formatMoneyColumns(
  amountMinor: number,
  currency: string,
  locale: string,
): { integer: string; fraction: string; suffix: string } {
  if (!Number.isSafeInteger(amountMinor))
    return { integer: '—', fraction: '', suffix: '' }
  const { formatter, amount } = moneyFormatter(
    amountMinor,
    currency,
    locale,
    'code',
  )
  const parts = formatter.formatToParts(amount)
  const integerEnd = parts.findLastIndex((part) => part.type === 'integer') + 1
  const fractionEnd =
    parts.findLastIndex((part) => part.type === 'fraction') + 1
  const numberEnd = Math.max(integerEnd, fractionEnd)
  const join = (items: Intl.NumberFormatPart[]) =>
    items.map(({ value }) => value).join('')
  return {
    integer: join(parts.slice(0, integerEnd)),
    fraction: join(parts.slice(integerEnd, numberEnd)),
    suffix: join(parts.slice(numberEnd)),
  }
}
