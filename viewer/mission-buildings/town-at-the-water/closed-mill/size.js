// Shared measurements for the closed mill, in metres. North (-z) is the water, the county road is south.
export const FY = .9, L2 = 5.4, L3 = 9.9, RF = 14.4, STEP = 4.5       // the floors: ground, second, third, flat roof
export const M0 = { x0: -18, z0: -14, x1: 18, z1: 10 }                // the mill
export const HALL = { x: -3, eave: 12.6, ridge: 15.9 }                // saw hall west of x, open from floor to roof
export const WELL = { x0: -3, z0: -6, x1: 3, z1: 2 }                  // the stairwell in the middle
export const CONV = { x0: -11, x1: -9, z0: -39, z1: -14, y0: .2, y1: L2 } // the conveyor from the pond to the second floor
export const convY = z => CONV.y0 + (z - CONV.z0) / (CONV.z1 - CONV.z0) * (CONV.y1 - CONV.y0)
export const A = { x0: 34, z0: -16, x1: 52, z1: 8 }                   // dry warehouse, still standing
export const B = { x0: -62, z0: -14, x1: -46, z1: 10 }                // warehouse with half its roof gone
export const COAST = [[-190, -4], [-120, -18], [-80, -26], [-56, -30], [-36, -27], [-24, -29], [-10, -31], [6, -28], [24, -31], [46, -27], [70, -31], [100, -22], [150, -10], [200, 0], [220, -80], [150, -160], [40, -185], [-70, -185], [-170, -150], [-215, -70]]
