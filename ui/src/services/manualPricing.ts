import { manualPriceSchema, type ManualPrice } from '@camping/contracts'

export type ManualPriceDraft = {
  nightly: number | '' | null
  discountType: '' | 'fixed' | 'percent'
  fixed: number | ''
  percent: string
  reason: string
}

export const emptyManualPrice: ManualPriceDraft = {
  nightly: null,
  discountType: '',
  fixed: '',
  percent: '',
  reason: '',
}

export function manualPriceDraft(price?: ManualPrice): ManualPriceDraft {
  if (!price) return emptyManualPrice
  return {
    nightly: price.groupNightlyMinor ?? null,
    discountType: price.discount?.type ?? '',
    fixed: price.discount?.type === 'fixed' ? price.discount.value : '',
    percent:
      price.discount?.type === 'percent'
        ? String(price.discount.value / 100)
        : '',
    reason: price.reason ?? '',
  }
}

export function manualPriceFromDraft(
  draft: ManualPriceDraft,
): ManualPrice | null | undefined {
  if (draft.nightly === null && !draft.discountType) return undefined
  if (
    draft.nightly === '' ||
    (draft.discountType === 'fixed' && draft.fixed === '') ||
    (draft.discountType === 'percent' &&
      !/^\d{1,3}(?:[.,]\d{1,2})?$/.test(draft.percent))
  )
    return null
  const result = manualPriceSchema.safeParse({
    groupNightlyMinor: draft.nightly ?? undefined,
    discount:
      draft.discountType === 'fixed'
        ? { type: 'fixed', value: draft.fixed }
        : draft.discountType === 'percent'
          ? {
              type: 'percent',
              value: Math.round(Number(draft.percent.replace(',', '.')) * 100),
            }
          : undefined,
    reason: draft.reason.trim() || undefined,
  })
  return result.success ? result.data : null
}
