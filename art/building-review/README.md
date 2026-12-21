# Bayou Main Street building review

In **Play** or **Explore Town**, cross the bayou on Gin Road going south, then turn east onto Porch Lane. Look for the raised house with a louvered dormer on the north side. The structural shells and collision boundaries remain in place. The new Blender meshes supply the architectural details and freight stacks.

| Location | Before · 51c77e6 | With Blender parts |
| --- | --- | --- |
| Porch Lane · roof, raised porch and dirt road | [![Original porch](before-porch.jpg)](before-porch.jpg) | [![Updated porch](after-porch.jpg)](after-porch.jpg) |
| Main Street · storefront awnings | [![Original shops](before-shops.jpg)](before-shops.jpg) | [![Updated shops](after-shops.jpg)](after-shops.jpg) |
| Industrial district · warehouse roof and freight | [![Original warehouse](before-mill.jpg)](before-mill.jpg) | [![Updated warehouse](after-mill.jpg)](after-mill.jpg) |

## Cost of the first update

The first shared GLB was 268,772 bytes. Town.zip grew by 60,062 bytes and Deputy.zip by 60,065 bytes.

These are short software-renderer samples in headless Chromium with SwiftShader. Each uses ten animation frames after loading, a 1280 × 800 viewport at 0.9 device scale, reduced motion, the same zoom and dry weather at 16:50. The HUD was hidden and the starting coordinates overridden for the captures. Frame rates vary with shared CPU load. Check the target PC GPU before expanding the model budget.

| Camera position (x, z) | FPS before → after | Draw calls | Triangles |
| --- | --- | --- | --- |
| Porch Lane (58, 105) | 1.80 → 1.30 | 65 → 81 | 215,740 → 242,624 |
| Shops (−21, −8) | 1.23 → 1.21 | 128 → 132 | 182,340 → 187,260 |
| Industrial (−14, −72) | 1.42 → 1.22 | 38 → 46 | 85,184 → 103,388 |

## Second pass · two homes

The two-story house stands immediately east of the first Porch Lane home. The Pump House stands between Cottonwood House and Last House on the Trail. Both are exteriors. Inspect the Pump House clue at the foot of the stairs.

| Location | Before · 38e04b3 | Updated |
| --- | --- | --- |
| Porch Lane (70, 103) | [![Raised house](before-gallery.jpg)](before-gallery.jpg) | [![Two-story gallery, planters and French doors](after-gallery.jpg)](after-gallery.jpg) |
| Swamp Trail (−160, 158) | [![Original Pump House](before-pump.jpg)](before-pump.jpg) | [![Damaged roof and exposed rafters](after-pump.jpg)](after-pump.jpg) |

Both screenshots in each pair use the same camera and dry late-afternoon lighting at 1040 × 860 with 0.9 device scale. The kit now includes twelve meshes and weighs 427,976 bytes. The second pass added 31,246 bytes to each playable ZIP.

## Third pass · shotgun houses and single-wides

Three vacant shotgun houses share a damaged porch screen, vines, exposed rafters and a roof patch held down with battens. Three unnamed lots now have single-wide trailers. The boarded trailer near Church Street at (−96, 24) is vacant. The other two at (76, 120) and (−207, 79) have lit doors and rooftop cooling. All six are exteriors.

| Camera position | Before · 5f0d29b | Updated |
| --- | --- | --- |
| Old neighborhood (94, 150) | [![Original shotgun](before-shotgun.jpg)](before-shotgun.jpg) | [![Weathered shotgun porch](after-shotgun.jpg)](after-shotgun.jpg) |
| Old neighborhood (76, 126) | [![Original house](before-trailer.jpg)](before-trailer.jpg) | [![Single-wide with striped canopy](after-trailer.jpg)](after-trailer.jpg) |
| High Water Cottage (−113, 161) | [![Original cottage](before-cottage.jpg)](before-cottage.jpg) | [![Overgrown cottage](after-cottage.jpg)](after-cottage.jpg) |

The kit totals 800,968 bytes. Each playable ZIP grew by 78,399 bytes. The screenshots use a fixed afternoon clock and the same zoom within each pair. The road and trail are still open to players.

## Fourth pass · Bayou Quick Mart

Follow Main Street east from the sheriff’s office. Bayou Quick Mart is on the left just before North Highway. Park on the west side or drive either side of the raised island to reach the highway exit. Prices are scenery. The station remains an exterior and fuel consumption is still paused.

| Location | Before · f0f79fe | Updated |
| --- | --- | --- |
| Forecourt (143, −12) | [![Former station](before-fuel.jpg)](before-fuel.jpg) | [![Bayou Quick Mart and pump island](after-fuel.jpg)](after-fuel.jpg) |
| Early evening (146, −14) | [![Original station at dusk](before-evening.jpg)](before-evening.jpg) | [![Lit shop and roadside price sign](after-evening.jpg)](after-evening.jpg) |
| Delta General (−14, −5) | [![Original frontage](before-general.jpg)](before-general.jpg) | [![Ice freezer and soda cases](after-general.jpg)](after-general.jpg) |

The captures use the same clock, weather and camera within each pair. A final adjustment removed a narrow overlap between pavement sections at the parking lot. The kit now weighs 1,007,228 bytes and each playable ZIP grew by 44,561 bytes.

## Fifth pass · Sheriff’s Office

On Main Street at Canal Road, the **Patrol** stall sits west of the fenced **Secure Intake** bay. During a personal transport, pull straight into Secure Intake. Leave room on the right by the side door. Stop, exit with **V**, and use **E** at the cruiser to unload. Walk to the office wall inside the bay and press **E** at Secure Intake. Book at Reception, then escort the detainees to Holding. Curbside unloading and the front entrance remain available.

| View | Before · 4722d11 | Updated |
| --- | --- | --- |
| Public entrance | [![Former office](before-sheriff.jpg)](before-sheriff.jpg) | [![Brick office with star pediment](after-sheriff.jpg)](after-sheriff.jpg) |
| West approach | [![Visitor parking](before-intake.jpg)](before-intake.jpg) | [![Patrol stall and intake bay](after-intake.jpg)](after-intake.jpg) |
| Evening | [![Former exterior at dusk](before-evening-office.jpg)](before-evening-office.jpg) | [![Lit entrance signs and lamps](after-evening-office.jpg)](after-evening-office.jpg) |

This pass added 15,080 bytes to each playable archive. The shared Blender kit is 1,070,984 bytes.

| Reception and booking | Evidence |
| --- | --- |
| [![Booking desk](after-booking.jpg)](after-booking.jpg) | [![Evidence lockers](after-evidence.jpg)](after-evidence.jpg) |

The room views use inspection camera positions. Press **E** in Evidence to read the officer’s sealed-item and supply counts. The lockers and fingerprint reader are scenery. Booking continues through the Reception interaction.

## Sixth pass · Swamp Trail and the bayou

From Main Street, take Canal Road or Gin Road south to either wooden bridge. Swamp Trail runs west past the four abandoned properties. Look for the gap in the fence near the drainage cut between Cottonwood House and the Pump House.

| View | Before · dfe470a | Updated |
| --- | --- | --- |
| Canal Road (−50, 75) | [![Original crossing](before-bayou.jpg)](before-bayou.jpg) | [![Bald cypress and Spanish moss](after-bayou.jpg)](after-bayou.jpg) |
| Gin Road (52, 70) | [![Original bridge](before-gin.jpg)](before-gin.jpg) | [![Trees along the channel](after-gin.jpg)](after-gin.jpg) |
| Swamp Trail (−145, 165) | [![Original dirt lane](before-trail.jpg)](before-trail.jpg) | [![Ruts and drainage cuts](after-trail.jpg)](after-trail.jpg) |

The dry comparisons use the same clock, weather and inspection position in each pair. The new kit weighs 1,166,248 bytes. The two playable ZIPs each grew by 38,918 bytes.

The route test drives the cruiser across both bridges in both directions, walks the trail from end to end and checks vehicle clearance at eleven positions along each segment. The station reachability test checks all four clue locations.

| Swamp Trail in rain | Gin Road in rain |
| --- | --- |
| [![Rain over the ruts](after-rain.jpg)](after-rain.jpg) | [![Rain on the bayou](after-storm.jpg)](after-storm.jpg) |

The rain views use 87% rain with motion enabled. Water and mud are visual effects. Traction and walking speeds are unchanged.
