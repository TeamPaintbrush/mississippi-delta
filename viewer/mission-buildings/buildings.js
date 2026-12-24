// The list behind index.html. Folder rule: viewer/mission-buildings/<town>/<building>/ holds index.html, build.js and README.md.
// To add a building: copy an existing folder, edit build.js and README.md, set status to 'built' and fill in path below.
const B = (n, name, what, plot = 407, o = {}) => ({ n, name, what, plot, status: 'todo', ...o })
export const TOWNS = [
  { id: 'town-at-the-water', name: 'Town at the Water', gang: 'Black Bayou Reapers', buildings: [
    B(1, 'Fuel dock office', 'Investigation, then a short chase along the dock', 407, { status: 'draft', path: 'town-at-the-water/fuel-dock-office' }),
    B(2, "Constable's post", 'One-room post. Honest, bought or scared'), B(3, 'Boat repair shed', 'First full shootout, boats as cover'),
    B(4, 'Closed mill', 'Three floors, a meeting that goes wrong'), B(5, 'Cold storage pier', 'Boss site and the ledger', 575, { boss: true })] },
  { id: 'levee-road', name: 'Levee Road', gang: 'Levee Kings', buildings: [
    B(1, 'Pump house', 'The toll handover'), B(2, 'Cotton gin', 'Large indoor fight with a loft'), B(3, 'Grain elevator', 'Sniper lane, then a climb'),
    B(4, 'Barn pair', 'Ambush from ditches and crop rows'), B(5, 'Floodwall garage', 'Boss site, stolen machinery', 575, { boss: true })] },
  { id: 'swamp-crossing', name: 'Swamp Crossing', gang: 'Gator Boys', buildings: [
    B(1, 'Gas station', 'Mission base 1'), B(2, 'Tire and junk row', 'Mission base 2'), B(3, 'Old main street', 'Mission base 3'), B(4, 'Sunken quarter', 'Mission base 4', 407),
    B(5, 'Hunting lodge', 'Boss base', 575, { boss: true }), B(6, 'Ghost hamlet', 'Optional side base'), B(7, 'Bayou Point', 'Back-water piers', 576)] },
  { id: 'bayou-main-street', name: 'Bayou Main Street', gang: 'Piney Woods Outlaws', buildings: [
    B(1, "Sheriff's office", 'Hub for dispatch, custody and evidence. 13 rooms, roof and prisoner yard', 407, { status: 'built', path: 'bayou-main-street/sheriffs-office' }), B(2, 'Moss Motor', 'Chapter One: the driver hides here, then the first ambush. Three bays, a pit, a loft and a scrap yard', 407, { status: 'built', path: 'bayou-main-street/moss-motor' }), B(3, 'Picture House', ''), B(4, 'Laundry yards', ''), B(5, 'Warehouse 41', ''), B(6, 'Freight depot', '')] },
  { id: 'rest-stops', name: 'Highway Rest Stops', gang: 'Long Haulers', buildings: [B(1, 'Truck stop diner and store', '', 407), B(2, 'Motel', ''), B(3, 'Repair bay', ''), B(4, 'Weigh office', ''), B(5, 'Restroom block', '')] },
  { id: 'memphis', name: 'Memphis', gang: 'The Caller', buildings: [B(1, 'Rail yard', '', 575, { boss: true }), B(2, 'Boxcar rows', ''), B(3, 'Highway overpass', ''), B(4, 'Broken bridge ramp', ''), B(5, 'Closed weigh station', '')] },
]
