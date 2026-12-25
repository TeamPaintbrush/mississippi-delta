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
    ['Fuel dock office', 'Read the day book unseen, then get out. Office with an upstairs lookout, boathouse with a loft, long fuel dock, island hideout and three waves', built('town-at-the-water/fuel-dock-office')],
    ["Constable's post", "This town's sheriff's sub station. One-room post in three versions (honest, bought or scared), with the church and graveyard across the road", built('town-at-the-water/constables-post')], ['Boat repair shed', 'First full shootout. Large lot of old and broken boats, open shed over a slip, loft on two sides, two docks and three waves', built('town-at-the-water/boat-repair-shed')],
    ['Closed mill', 'A meeting that goes wrong. Three floors round a middle stairwell, catwalk, conveyor from the pond, two warehouses, log yard and three waves', built('town-at-the-water/closed-mill')], ['Cold storage pier', 'Boss site and the ledger. One long walkway, loading bays, cold rooms, freezer floor, office, back hatch to a fast boat and four waves', built('town-at-the-water/cold-storage-pier')], ['Swamp lake', 'Not a building: the lake the town stands on. Boardwalks, five islands, stilt cabins and a fish camp you can go into', built('town-at-the-water/swamp-lake')]]),
  town('levee-road', 'levee', 'Levee Road', 'Levee Kings', [
    ['Pump house', 'The toll handover'], ['Cotton gin', 'Large indoor fight with a loft'], ['Grain elevator', 'Sniper lane, then a climb'],
    ['Barn pair', 'Ambush from ditches and crop rows'], ['Floodwall garage', 'Boss site, stolen machinery'], ["Sheriff's sub station", 'Curved steel hut against the levee, with a radio mast']]),
  town('swamp-crossing', 'swamp', 'Swamp Crossing', 'Gator Boys', [
    ['Gas station', 'First fight, at the end of a long plank bridge. Lookout on the canopy, bait shop, two houses and three waves', built('swamp-crossing/gas-station')], ['Tire and junk row', 'Drive-through garage, two tire shops, a tire maze, stacked cars, a dead-end alley and three waves', built('swamp-crossing/tire-and-junk-row')], ['Old main street', 'Nine buildings on one street with a walk over the roofs, a school bus in the road and three waves', built('swamp-crossing/old-main-street')], ['Sunken quarter', 'Flooded houses joined by plank walks, a fallen church, skiffs and three waves', built('swamp-crossing/sunken-quarter')],
    ['Hunting lodge', 'Compound of twelve lodges, five abandoned. Trap wood, dead ends, roadblocks of cars and four waves', built('swamp-crossing/hunting-lodge')], ['Ghost hamlet', 'Optional side base. Five empty houses on a dirt loop, one road in and two waves', built('swamp-crossing/ghost-hamlet')], ['Bayou Point', 'Two long piers, a boathouse, an old ferry, a rooming house and three waves', built('swamp-crossing/bayou-point')], ["Sheriff's sub station", 'Stilt cabin with a wrap-around porch, a boat ramp and a radio mast. A place to save, book and resupply', built('swamp-crossing/sheriffs-sub-station')]]),
  town('bayou-main-street', 'main', 'Bayou Main Street', 'Piney Woods Outlaws', [
    ["Sheriff's Office", 'Hub for dispatch, custody and evidence. 13 rooms, roof and prisoner yard', built('bayou-main-street/sheriffs-office')],
    ['Moss Motor', 'Chapter One: the driver hides here, then the first ambush. Three bays, a pit, a loft and a scrap yard', built('bayou-main-street/moss-motor')],
    ['Picture House', 'The alarm call with the four-person crew. Auditorium with a film running, balcony, projection booth and backstage', built('bayou-main-street/picture-house')],
    ['Laundry yards', 'Chapter One: the narrow cut, then the shooter behind the sheets. Steam laundry, drying loft, mending shop and three sheet yards', built('bayou-main-street/laundry-yards')], ['Warehouse 41', 'The last Chapter One fight. Dock, loading yard, crate rows, catwalk, shipping office and a rail siding', built('bayou-main-street/warehouse-41')], ['Freight depot', "The Outlaws' base on the freight line. Depot with a cellar, four tracks, goods shed, engine shed, truck shop and signal tower", built('bayou-main-street/freight-depot')]]),
  town('rest-stops', 'rest', 'Highway Rest Stops', 'Long Haulers', [
    ['Truck stop diner and store', 'The meeting place, with a regular booth'], ['Motel', 'The Big Meeting'], ['Repair bay', 'Trucks and trailers as walls'], ['Weigh office', 'Checks and records'], ['Restroom block', 'A quiet stop with civilians close by'], ["Sheriff's sub station", 'Old filling station turned into a deputy\'s office']]),
  town('memphis', 'memphis', 'Memphis', 'The Caller', [
    ['Rail yard', 'The finale. Tracks, signal tower and station house, nearly half a mile long'], ['Boxcar rows', 'Maze of cover'], ['Highway overpass', 'The shootout moves along the highway'], ['Broken bridge ramp', 'The way out, ending on the water'], ['Closed weigh station', 'Last stand on the highway'], ["Sheriff's sub station", 'Command trailer and awnings on a gravel lot']]),
]
