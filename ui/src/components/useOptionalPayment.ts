import { useState } from 'react'
import { paymentInputSchema, type PaymentInput } from '@camping/contracts'
import { createUuid } from '../services/uuid'

export function usePaymentDraft(initialAmount: number | null = 0) {
  const [amount, setAmount] = useState<number | '' | null>(initialAmount)
  const [method, setMethod] = useState<PaymentInput['method']>('cash')
  const [idempotencyKey, setIdempotencyKey] = useState(createUuid)

  return {
    amount,
    setAmount,
    method,
    setMethod,
    reset() {
      setAmount(initialAmount)
      setMethod('cash')
      setIdempotencyKey(createUuid())
    },
    input(balance: number, paidOn: string) {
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

export function useOptionalPayment() {
  const draft = usePaymentDraft(null)
  const [enabled, setEnabled] = useState(false)
  return {
    ...draft,
    enabled,
    setEnabled,
    reset() {
      setEnabled(false)
      draft.reset()
    },
    input(balance: number, paidOn: string) {
      return enabled ? draft.input(balance, paidOn) : undefined
    },
  }
}
