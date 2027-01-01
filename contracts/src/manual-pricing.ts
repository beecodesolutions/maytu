import { z } from 'zod'
import { moneySchema } from './contract-primitives'

export const manualPriceSchema = z
  .strictObject({
    groupNightlyMinor: moneySchema.optional(),
    discount: z
      .discriminatedUnion('type', [
        z.strictObject({ type: z.literal('fixed'), value: moneySchema }),
        z.strictObject({
          type: z.literal('percent'),
          value: moneySchema.max(10000),
        }),
      ])
      .optional(),
    reason: z.string().trim().min(1).max(500).optional(),
  })
  .refine(
    (value) =>
      value.groupNightlyMinor !== undefined || value.discount !== undefined,
  )

export type ManualPrice = z.infer<typeof manualPriceSchema>

export function applyManualPrice(
  accommodationMinor: number,
  nights: number,
  price: ManualPrice,
) {
  const base = BigInt(accommodationMinor)
  const subtotal =
    price.groupNightlyMinor === undefined
      ? base
      : BigInt(price.groupNightlyMinor) * BigInt(nights)
  if (subtotal > BigInt(Number.MAX_SAFE_INTEGER))
    throw new RangeError('Monetary overflow')
  const discount = price.discount
    ? price.discount.type === 'fixed'
      ? BigInt(price.discount.value)
      : (subtotal * BigInt(price.discount.value) + 5000n) / 10000n
    : 0n
  const applied = discount > subtotal ? subtotal : discount
  return {
    rateAdjustmentMinor: Number(subtotal - base),
    discountMinor: Number(applied),
    totalMinor: Number(subtotal - applied),
  }
}
