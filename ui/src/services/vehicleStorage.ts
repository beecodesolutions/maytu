export function vehicleLabel(value: {
  licensePlate?: string
  vehicleDescription?: string
}): string {
  return [value.licensePlate, value.vehicleDescription]
    .filter(Boolean)
    .join(' · ')
}
