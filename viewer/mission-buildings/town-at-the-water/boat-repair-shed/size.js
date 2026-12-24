// Shared measurements for the boat repair shed, in metres. North (-z) is the lake.
export const FY = .4, LY = 4.7, TOP = 8                                 // shed floor, loft, eaves
export const S = { x0: -16, z0: -24, x1: 20, z1: 6 }                    // the shed
export const SLIP = { x0: -3, x1: 5, z0: -24, z1: -2 }                  // the opening with the ramp into the water
export const rampY = z => FY - (SLIP.z1 - z) / 22 * 1.8
export const LOT = { x0: -84, z0: 2, x1: -22, z1: 38.4 }                // the boat lot
export const COAST = [[-200, 0], [-130, -10], [-92, -16], [-60, -13], [-34, -17], [-14, -14], [-7.4, -12.5], [-6.4, -8.6], [-3.5, -7], [1, -6.8], [5.5, -7], [8.4, -8.6], [9.4, -12.5], [18, -13], [40, -17], [62, -12], [92, -17], [130, -8], [200, 4], [220, -70], [160, -150], [60, -180], [-60, -185], [-160, -150], [-215, -70]]
