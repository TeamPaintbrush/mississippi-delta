// Shared measurements for the cold storage pier, in metres. The deck is level with the land (y = 0); the river is lower, at WY. North (-z) is open water.
export const WY = -.9, DY = .02, FY = 1.15, LY = 6.05, RF = 11         // river, deck, loading floor (level with a truck bed), upper floor, roof
export const DECK = { x0: -44, z0: -76, x1: 44, z1: -8 }               // the big platform
export const WALK = { x0: -4.5, z0: -8, x1: 4.5, z1: 52 }              // the only way in
export const S = { x0: -30, z0: -66, x1: 30, z1: -30 }                 // the cold storage building
export const HATCH = { x0: 24, z0: -65.7, x1: 26, z1: -62.6 }          // opening in the hatch room floor
export const NOTCH = { x0: 21, z0: -76, x1: 29, z1: -66 }              // gap in the deck behind the hatch
export const BAYS = [-23, -14, -5, 4, 13]                              // loading bay centres
export const COAST = [[-300, 40], [-200, 52], [-130, 46], [-90, 50], [-50, 47], [-20, 49], [0, 50.5], [24, 48], [60, 50], [100, 45], [150, 51], [220, 44], [300, 36], [330, -80], [240, -200], [80, -235], [-90, -235], [-250, -190], [-330, -70]]
