import { describe, expect, it } from 'vitest'
import { getDistanceBetweenCoordinates } from './get-distance-between-coordinates'

describe('Get distance between coordinates', () => {
  it('should return 0 for the same coordinates', () => {
    const distance = getDistanceBetweenCoordinates(
      { latitude: -23.5613, longitude: -46.6565 },
      { latitude: -23.5613, longitude: -46.6565 },
    )

    expect(distance).toBe(0)
  })

  it('should calculate the distance between two coordinates', () => {
    // Avenida Paulista (SP) -> Parque Ibirapuera (SP): ~4 km
    const distance = getDistanceBetweenCoordinates(
      { latitude: -23.5613, longitude: -46.6565 },
      { latitude: -23.5874, longitude: -46.6576 },
    )

    expect(distance).toBeGreaterThan(2)
    expect(distance).toBeLessThan(5)
  })
})
