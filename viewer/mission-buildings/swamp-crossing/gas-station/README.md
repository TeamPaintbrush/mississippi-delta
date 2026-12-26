# Gas station: build sheet

Swamp Crossing, first in play order. Page: <http://localhost:5173/mission-buildings/swamp-crossing/gas-station/>

The lookout at the end of the bridge. Whoever holds the canopy sees every car that crosses.

## Mission record — Running on Empty

This area is Mission 2 in the Swamp Crossing arc. The playable Delta Row encounter uses this building and its surrounding bridge, canopy, bait shop, dock, farm stand and empty houses. The complete narrative record is also indexed at [`docs/story/missions/running-on-empty.md`](../../../../docs/story/missions/running-on-empty.md).

### Objective

Cross the bridge, reach the gas station, stop the lookout's radio call when possible, and secure the station before moving toward Tire and Junk Row.

### Play sequence

1. Exit the vehicle and approach the gas station plot.
2. Start the encounter at the bridge, wrecks or forecourt.
3. Clear the lookout and the first road crew.
4. Move through the bays, shop, roof, pump island and tank side.
5. Stop the lookout's radio call during the 12-second window when possible.
6. Clear the dock and nearby-house response.
7. Review the radio lead toward Tire and Junk Row.

### Combat record

| Scene | Area | Enemies | Routes |
|---|---|---:|---|
| The lookout | Bridge, wrecks and canopy | 3 | Push through the chain, take the north bank or climb toward the canopy |
| The bays | Forecourt and station | 4 | Garage, shop, roof plank or tank side |
| The call was made | Dock, empty house and farm stand | 4 | Bait-shop dock, back water, north road or farm-side cover |

The encounter supports cover, pistol fire, reloading, crouching, surrender orders, arrests, keyboard input and standard Xbox and PlayStation controllers. Tin alarms, broken glass and oil slicks can change the fight. Crouching bypasses a hazard once.

### Decisions and outcomes

| Situation | Player decision | Result |
|---|---|---|
| Lookout has a radio path | Shoot, surrender or close the distance | The fight continues. Gunfire reports shots and can advance the call |
| Radio call is stopped | Reach the lookout before the timer completes | Two boat reinforcements stay out of the final response |
| Radio call completes | Continue through the station | The dock crew and nearby positions join the response |
| Suspect is wounded | Order surrender or keep firing | Surrender enables a close cuff action. A downed suspect counts as a casualty |
| Officer is down | Retry | The selected officer resumes from the last saved wave |

### Current implementation

The Delta Row prototype saves wave progress, arrests, casualties, radio state and triggered hazards per officer in the browser. Its radio lead is currently a local result card. Booking records, the station case board, county response and the Tire and Junk Row campaign handoff remain open integration work.

## Size

| Part | Size |
| --- | --- |
| Station | 52 x 30 ft, flat roof you can stand on |
| Canopy | 43 x 23 ft, 13 ft up, joined to the roof by a plank |
| Bridge | 131 ft of planks |
| Bait shop | 30 x 23 ft |
| Plot | 669 x 262 ft, 8 parking spaces |

## Places

| Place | Use in a mission |
| --- | --- |
| Plank bridge | The way in. No cover |
| Wreck and chain | Push through, wade the north bank, or go round |
| Station: garage, shop, back office | The radio is in the back office. Stop the call |
| Canopy and roof | The lookout |
| Bait shop and dock | Still open. The keeper knows the back water |
| Farm stand, two empty houses | Ways round, and places to be shot from |

## Waves (proposal)

Three waves of 3, 4 and 4. Press 1 to 3 on the page.

| Wave | Starts when | Who |
| --- | --- | --- |
| 1. The lookout | You come off the bridge, or your headlights reach the chain | Lookout, behind the wrecks, pump island |
| 2. The bays | You reach the forecourt | Under the lift, shop, roof, by the tank |
| 3. The call was made | You go into the station, or two minutes after the radio is used | First boat, second boat, empty house, farm stand |

## Who can catch you here (proposal)

The lookout sees headlights from the far end of the bridge. The bait keeper sees everything and talks to whoever pays. If the radio call goes out, the next bases know your car.

## Checked

- An automatic walk test reached all 11 rooms, the roof and the canopy with the doors open.
- All 11 wave routes can be walked.
- Looked at by day and night.

## Not done

- Physical boat arrivals.
- Booking and station case-board integration.
- Continuous hardware playtest from the bridge and canopy.
- Long-term county and mission consequences.
