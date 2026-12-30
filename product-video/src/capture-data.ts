export const viewport = { width: 390, height: 844 }

export type Rect = { x: number; y: number; width: number; height: number }
export type Cue = { time: number; rect: Rect }

export type Take = {
  duration: number
  openingTotal: Cue
  stayBalance: Cue
  paymentField: Cue
  recordedPayment: Cue
  closingTotal: Cue
  taps: Cue[]
  rodrigo?: {
    updatedBalance: Cue
    submitPayment: Cue
    advanceMinor: number
    amountMinor: number
  }
}

export const fps = 30
export const openingSeconds = 9.5
export const demoSeconds = 25
export const closingSeconds = 5
