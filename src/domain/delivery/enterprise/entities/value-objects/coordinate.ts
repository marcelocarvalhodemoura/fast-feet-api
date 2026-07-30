export class Coordinate {
  readonly latitude: number
  readonly longitude: number

  constructor(latitude: number, longitude: number) {
    this.latitude = latitude
    this.longitude = longitude
  }

  equals(other: Coordinate) {
    return this.latitude === other.latitude && this.longitude === other.longitude
  }

  toValue() {
    return { latitude: this.latitude, longitude: this.longitude }
  }
}
