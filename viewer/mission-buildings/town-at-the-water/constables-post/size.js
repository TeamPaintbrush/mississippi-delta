// Shared measurements for the constable's post, in metres. The road runs east-west at z = 2.5, the post is north of it, the church south.
export const FY = .6, H = 3                                          // floors of both buildings, room height in the post
export const A = { x0: -11, z0: -13.5, x1: 0, z1: -5.5 }             // the post: one room
export const B = { x0: -11, z0: -17.5, x1: -3, z1: -13.5 }           // lean-to at the back
export const C = { x0: 3, z0: 11.6, x1: 11.5, z1: 23.6, eave: 4.6, loft: 3.4 } // the church
export const TW = { x0: 5.9, z0: 9, x1: 8.6, z1: 11.6, bell: 6.2, top: 8.9 }   // its tower
export const COAST = [[-150, -10], [-80, -14], [-46, -19], [-30, -22], [-14, -23.6], [2, -22], [16, -23], [30, -20], [50, -22], [90, -12], [150, -6], [170, -70], [110, -140], [0, -160], [-110, -140], [-170, -70]]
