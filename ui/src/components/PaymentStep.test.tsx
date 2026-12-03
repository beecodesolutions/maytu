import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { i18nReady } from '../app/i18n'
import PaymentStep from './PaymentStep'

await i18nReady

it.each([
  { amount: 0, active: '0 %' },
  { amount: 6250, active: '25 %' },
  { amount: 12501, active: '50 %' },
  { amount: null, active: '100 %' },
  { amount: 7000, active: undefined },
  { amount: '', active: undefined },
] as const)(
  'marks $active as active for a payment of $amount minor units',
  ({ amount, active }) => {
    const html = renderToStaticMarkup(
      <PaymentStep
        payment={{
          amount,
          setAmount: () => {},
          method: 'cash',
          setMethod: () => {},
        }}
        balance={25001}
        currency="MXN"
        totalLabel="Total"
        busy={false}
      />,
    )

    const activeButtons = Array.from(
      html.matchAll(/<button\b[^>]*aria-pressed="true"[^>]*>(\d+ %)/g),
      ([, label]) => label,
    )
    expect(activeButtons).toEqual(active ? [active] : [])
  },
)
