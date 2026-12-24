// The list behind index.html. Folder rule: viewer/mission-buildings/<town>/<building>/ holds index.html, build.js and README.md.
// Plot sizes and parking are in plots.json. To add a building: copy an existing folder, edit build.js and README.md,
// then set its status and path below.
import PLOTS from './plots.json'
const town = (id, key, name, gang, list) => ({ id, name, gang, buildings: list.map(([title, what, o], i) => {
  const p = PLOTS[key].find(q => q[0] === title); if (!p) throw new Error(`${title} is missing from plots.json`)
  return { n: i + 1, name: title, what, w: p[1], d: p[2], parking: p[3], boss: !!p[4], status: 'todo', ...o } }) })
const built = path => ({ status: 'built', path })
export const TOWNS = [
  town('town-at-the-water', 'water', 'Town at the Water', 'Black Bayou Reapers', [
    ['Fuel dock office', 'Investigation, then a short chase along the dock', { status: 'draft', path: 'town-at-the-water/fuel-dock-office' }],
    ["Constable's post", 'One-room post. Honest, bought or scared'], ['Boat repair shed', 'First full shootout, boats as cover'],
    ['Closed mill', 'Three floors, a meeting that goes wrong'], ['Cold storage pier', 'Boss site and the ledger']]),
  town('levee-road', 'levee', 'Levee Road', 'Levee Kings', [
    ['Pump house', 'The toll handover'], ['Cotton gin', 'Large indoor fight with a loft'], ['Grain elevator', 'Sniper lane, then a climb'],
    ['Barn pair', 'Ambush from ditches and crop rows'], ['Floodwall garage', 'Boss site, stolen machinery']]),
  town('swamp-crossing', 'swamp', 'Swamp Crossing', 'Gator Boys', [
    ['Gas station', 'Mission base 1'], ['Tire and junk row', 'Mission base 2'], ['Old main street', 'Mission base 3'], ['Sunken quarter', 'Mission base 4'],
    ['Hunting lodge', 'Boss base'], ['Ghost hamlet', 'Optional side base'], ['Bayou Point', 'Back-water piers']]),
  town('bayou-main-street', 'main', 'Bayou Main Street', 'Piney Woods Outlaws', [
    ["Sheriff's Office", 'Hub for dispatch, custody and evidence. 13 rooms, roof and prisoner yard', built('bayou-main-street/sheriffs-office')],
    ['Moss Motor', 'Chapter One: the driver hides here, then the first ambush. Three bays, a pit, a loft and a scrap yard', built('bayou-main-street/moss-motor')],
    ['Picture House', 'The alarm call with the four-person crew. Auditorium with a film running, balcony, projection booth and backstage', built('bayou-main-street/picture-house')],
    ['Laundry yards', 'Alley shootouts and the narrow cut'], ['Warehouse 41', 'Where the freight is packed. The last Chapter One fight'], ['Freight depot', "The Outlaws' storage on the freight line"]]),
  town('rest-stops', 'rest', 'Highway Rest Stops', 'Long Haulers', [
    ['Truck stop diner and store', 'The meeting place, with a regular booth'], ['Motel', 'The Big Meeting'], ['Repair bay', 'Trucks and trailers as walls'], ['Weigh office', 'Checks and records'], ['Restroom block', 'A quiet stop with civilians close by']]),
  town('memphis', 'memphis', 'Memphis', 'The Caller', [
    ['Rail yard', 'The finale. Tracks, signal tower and station house, nearly half a mile long'], ['Boxcar rows', 'Maze of cover'], ['Highway overpass', 'The shootout moves along the highway'], ['Broken bridge ramp', 'The way out, ending on the water'], ['Closed weigh station', 'Last stand on the highway']]),
]
