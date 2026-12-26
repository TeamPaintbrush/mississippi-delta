# Mission 3 — Count the Tires

## Status

Playable in Delta Row. The current prototype has three combat scenes, two approaches per scene, hazards, checkpoints, and the plate-book result. The broader investigation handoff to `Which Porch` remains open.

## Premise

The tire shop's books can connect the hijacked truck to the people dismantling vehicles in Swamp Crossing. The player can approach as a customer, cut through the garage, or enter from Junk Alley before fighting through the tire maze.

## Mission flow

Clear the three scenes, return to the tire shop office, and compare the dispatch plate with the two book entries. `MS 714` identifies Finn Lowe and opens the next investigation lead. The alternate entry `MS 741` is treated as a decoy in the current prototype.

## Routes and hazards

Each scene has two starts. Tin alarms, broken glass, and oil slicks can alert guards, injure the officer, or slow movement. The player can avoid each hazard or crouch through it once.

## Implementation record

The current route and trap state are stored per officer in the browser. The mission does not yet write to the station case board, persistent criminal records, or `Which Porch`.
