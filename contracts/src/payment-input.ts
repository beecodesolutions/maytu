import { z } from 'zod'
import { moneySchema, paymentMethodSchema } from './contract-primitives'

export const paymentInputSchema = z.strictObject({
  amountMinor: moneySchema.min(1),
  method: paymentMethodSchema,
  paidOn: z.iso.date(),
  note: z.string().trim().max(200).default(''),
  idempotencyKey: z.uuid(),
})
export type PaymentInput = z.input<typeof paymentInputSchema>
