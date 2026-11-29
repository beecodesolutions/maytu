import { useState } from 'react'
import { paymentInputSchema, type PaymentInput } from '@camping/contracts'
import { createUuid } from '../services/uuid'

export function useOptionalPayment() {
  const [enabled, setEnabled] = useState(false)
  const [amount, setAmount] = useState<number | '' | null>(null)
  const [method, setMethod] = useState<PaymentInput['method']>('cash')
  const [idempotencyKey, setIdempotencyKey] = useState(createUuid)

  return {
    enabled,
    setEnabled,
    amount,
    setAmount,
    method,
    setMethod,
    reset() {
      setEnabled(false)
      setAmount(null)
      setMethod('cash')
      setIdempotencyKey(createUuid())
    },
    input(balance: number, paidOn: string) {
      if (!enabled) return undefined
      const result = paymentInputSchema.safeParse({
        amountMinor: amount ?? balance,
        method,
        paidOn,
        idempotencyKey,
      })
      return result.success && result.data.amountMinor <= balance
        ? result.data
        : null
    },
  }
}
