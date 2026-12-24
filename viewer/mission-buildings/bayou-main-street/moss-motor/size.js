// Shared measurements for Moss Motor, in metres.
export const FY = .12, H = 3.2, LY = 3.5, EV = 5.6, RISE = 2.6, LT = 6.05 // ground floor, ceiling height, loft floor, hall eaves, roof curve, loft ceiling
export const HX = 5, BAYS = [-.1, 5, 10.1], BW = 3.8, BH = 3.4              // hall centre line, bay centres, bay door size
export const PIT = { x0: 4.42, x1: 5.58, z0: -4.7, z1: 3.7, y: -1.4 }
const HALF = 8.36, RAD = (HALF * HALF + RISE * RISE) / (2 * RISE), CY = EV + RISE - RAD
export const arc = x => CY + Math.sqrt(RAD * RAD - (x - HX) ** 2)          // underside of the curved roof at x
