// Shared measurements for the Picture House, in metres.
export const FY = .15, UF = 4.3, WX = 9.5, Z0 = -20, Z1 = 9.5   // ground floor, upper floor, inside faces of the outer walls
export const LOW = -1.05, STAGE = -12.8, PRO = -14.2, SCR = -15 // lowest seat floor, stage edge, proscenium wall, screen
export const TOPF = 7.3, TOPA = 8.7, TOPS = 11.2                // ceilings: front block, auditorium, stage house
export const TIERS = [[1.5, 0, 4.3], [0, -1.5, 3.95], [-1.5, -3, 3.6], [-3, -4.4, 3.25]] // balcony steps: from z, to z, height
/** Height of the sloping auditorium floor at z. */
export const rake = z => z > -.5 ? FY : z < -10.5 ? LOW : FY + (z + .5) * (FY - LOW) / 10
