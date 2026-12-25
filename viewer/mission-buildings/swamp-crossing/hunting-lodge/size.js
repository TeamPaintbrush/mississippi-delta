// Shared layout for the hunting lodge compound, in metres. North (-z) is the back water, the dirt track comes in from the south.
export const FY = .57                                 // floor height of every lodge on dry ground
export const Y2 = FY + 2.75 + .16                     // upper floor of the two-storey lodges
export const STILT = 1.95                             // floor of the stilt lodge over the water
// [number, name, x, z, quarter turns, width, depth, plan, state]
export const LODGES = [
  [1, "Cade's lodge", 0, -22, 0, 18, 12, 'lodge', 'lived'], [2, 'Crew lodge', -38, -18, 0, 15, 11, 'lodge', 'lived'], [3, 'Old north lodge', 54, -37, 0, 15, 11, 'lodge', 'left'],
  [4, 'Guide lodge', -30, 36, 1, 12, 9, 'big', 'lived'], [5, 'Guest cabin', 30, 20, 3, 9, 7, 'cabin', 'lived'], [6, 'Gun lodge', 38, -14, 3, 12, 9, 'gun', 'lived'],
  [7, 'Sunk cabin', -92, 60, 1, 9, 7, 'cabin', 'ruin'], [8, 'Burnt lodge', -98, -8, 1, 12, 9, 'big', 'ruin'], [9, 'Trapper cabin', -72, -38, 0, 9, 7, 'cabin', 'left'],
  [10, 'Lookout lodge', 46, 70, 2, 12, 9, 'big', 'lived'], [11, 'Drowned lodge', 104, 40, 3, 12, 9, 'big', 'ruin'], [12, 'Stilt lodge', -52, -70, 2, 11, 8, 'cabin', 'lived']]
export const COAST = [[-210, 30], [-150, -20], [-124, -40], [-95, -54], [-66, -58], [-40, -60], [-10, -63], [16, -59], [44, -61], [76, -57], [104, -46], [122, -16], [126, 26], [128, 66], [150, 100], [220, 90], [250, -40], [200, -190], [0, -220], [-200, -170]]
export const PITS = [[-112.5, 26, -107.5, 30.5], [-120, 8, -115.5, 11.6], [-20, 5, -9, 13]]   // two stake pits in the woods, and the gator pit in the yard
