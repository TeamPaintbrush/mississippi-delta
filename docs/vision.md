Mississippi Delta — game vision and swamp environment brief
Document status — Working design brief. Confirmed direction, visual observations, recommended production work, and unresolved decisions are identified separately.

Project stage — Pre-production. No playable build or selected engine is established.
1. Purpose and use
This document brings together the agreed presentation, setting, latest swamp references, and information needed to plan development. Read it alongside project context, which remains the current project brief. Use the reference notes to track source limitations.

The immediate objective is a shared visual target that an artist, designer, or developer can use to build and review a small environment. Recommendations below guide a future prototype. They do not establish gameplay, engine, platform, budget, or release commitments.
2. Confirmed direction
- Create an original game set in the Mississippi Delta.
- Draw on swamps, bayous, waterways, levees, farmland, backroads, and small communities.
- Aim for an angled, top-down 3D presentation with expressive animation, detailed environments, atmospheric lighting, readable action, and polished interfaces.
- Use Matt Wolfe's Deadfall as a reference for presentation and development through playable iterations.
- Use the seven swamp images supplied in this conversation as the desired swamp appearance.
- Develop the project's own storyline, characters, places, and identity.
- Organize project material into documentation, references, and a future game source folder.
The player is a dirty cop. Confirmed gameplay direction includes drug selling, drug runs, stealing from criminals, vehicle break-ins, and stash-house activity. Engine, platform, detailed mission loop, controls, final world size, and combat systems remain open. The older five-town, 5 km × 5 km Unreal Engine proposal remains planning material.
3. How the two visual references work together
Reference	What it contributes	What still needs a project decision
Matt Wolfe's Deadfall	Angled camera, animation quality, readable action, interface polish, and iterative development inspiration	Exact camera, character treatment, gameplay, controls, and technical implementation
User's swamp images	Water, reed beds, sparse tree silhouettes, mist, sunlight, surface detail, and wetland composition	Asset source, biological accuracy, final material style, performance cost, and adaptation to gameplay
Earlier road concepts	Possible connections between rural places, crossings, and settlements	Which routes, towns, scale, and layout to retain
The swamp images include views near water level and higher views. They establish environment appearance. The project camera still needs testing at the intended angled overhead view.

A useful first comparison is a character in a small swamp scene, viewed through the gameplay camera. This will show whether the environmental detail and character style belong together.
4. Reading the supplied swamp images
The following labels describe the images in their supplied order. They are text descriptions of the conversation attachments, not paths to image files committed in this repository.
Image	Visible features	Application to our environment
1	Winding shallow-looking water, dense reed banks, sparse tall trees, bright sky, pale distant mist	Establish the balance of water openings, plant masses, and vertical silhouettes
2	Elevated view over irregular reed islands, a branching channel, bright reflected sunlight, and tree clusters	Test how wetland patterns read from above
3	Lower view with broad floating leaves, dark water, reed edges, and distant haze	Define surface layers and close material detail
4	A display labelled “Swampy forest” showing separate tree variants, shrubs, and a water sample	Suggests an asset showcase, but does not identify a vendor, license, engine, or exact product
5	Broad wetland with meandering channels, vegetation patches, and sparse trees fading into fog	Reference for the wider environment composition
6	A narrow channel framed by tall foreground trunks and dense reeds, with warm reflection	Reference for focal framing and layered depth
7	Elevated view of clustered reeds, connecting channels, pale sky, and a hazy tree line	Reference for repeating wetland patterns with natural variation
The images appear to show a rendered environment. Their labels do not establish geographic location or plant species. Their exact source, purchase status, and asset compatibility remain unverified.
5. Swamp visual identity
Overall atmosphere
The target is a humid, expansive wetland with quiet water, sunlit vegetation, and distance softened by mist. The supplied views feel bright and hazy. The initial reference lighting is a daylight or low-sun study. Time of day and weather systems remain undecided.

Maintain a sense of space between the foreground reeds, middle-distance channels, and distant tree line. The environment should feel connected beyond the immediate play area.
Land and water composition
- Shape water into branching channels and irregular open pockets.
- Group reeds into islands and banks with varied outlines and gaps.
- Place trees in uneven clusters, with occasional isolated trunks.
- Vary shoreline softness through mud, wet grass, roots, and shallow margins.
- Use changes in bank height and vegetation to explain where water collects.
- Establish clear transitions to firmer ground, roads, farmland, and settlement edges where those areas are included.
Recommended construction begins with a few strong land and water shapes. Add detail after those shapes read clearly from the gameplay camera.
Vegetation
The supplied images show dense narrow-leaved wetland vegetation, floating broad leaves, shrubs, bare trunks, and tall trees with sparse upper growth. Preserve that variety of height and silhouette.

Recommended asset groups include emergent reeds, bank grasses, floating leaves, low shrubs, living trees, standing dead trees, and fallen wood. Botanical species should be selected through Mississippi Delta research. Bald cypress and water tupelo are candidates for research, not identifications of the trees in these images.

Vary plant height, density, rotation, color, and clustering. Keep enough bare or low-detail ground near movement and interaction areas for the player to read their surroundings.
Water
The target surface combines dark olive-brown water, lighter reflected sky, floating vegetation, and irregular surface coverage. Water should communicate depth and the shoreline through several visual cues.

Recommended material studies include subtle ripples, muted reflections, shallow edge transitions, floating leaf patches, and restrained surface scum variation. Keep calm patches between areas of detail.

The appearance of shallow water does not establish whether it is walkable. Traversal rules must be designed separately and communicated consistently.
Ground and banks
Use muddy brown soil, wet dark margins, scattered plant litter, roots, and gradual vegetation transitions. Candidate details include exposed roots, partially submerged branches, and patches of saturated soil.

Road approaches, bridge ends, and levee edges should connect visibly to the surrounding terrain. Their final construction depends on the chosen world layout.
Color and value
Element	Target family	Review concern
Water	Olive, brown, subdued blue-gray reflections	Enough separation from traversable banks
Reeds and grasses	Muted green, ochre, straw, brown	Variation without excessive visual noise
Trees and roots	Dark brown and gray	Readable silhouettes against haze
Mist and sky	Pale cream, gray, soft blue	Distant depth while retaining useful visibility
Sunlit edges	Warm gold and pale yellow	Controlled highlights around play areas
Characters and interactions	To be designed against this environment	Visibility across bright water and dark vegetation
These are qualitative art targets. Numerical colors and exposure values should come from a scene test.
Lighting, fog, and movement
Use directional light to catch reed tips, trunks, and the water surface. Pair it with soft ambient light so shadowed banks retain detail. Layer haze through depth, with distant trees losing contrast gradually.

Recommended ambient motion includes gentle reed movement, small surface ripples, and restrained drifting particles. Tune motion so it supports the scene without concealing threats, paths, or interactions.

A night scene, storms, a day/night cycle, and changing water levels remain possible future explorations.
6. Camera and player readability
The angled overhead camera must make the swamp understandable while retaining its atmosphere.
- Test the player against pale reflections, muddy banks, dark reeds, and mist.
- Review whether foreground trunks or canopy hide the player or interaction targets.
- Prototype camera obstruction handling if tests reveal sustained occlusion.
- Keep route boundaries visible through shape, height, material, or vegetation changes.
- Ensure important information remains understandable when the camera moves.
- Use silhouettes and value separation alongside color cues.
- Review bloom, fog, reflections, particles, and interface text together.
- Test the smallest supported display once the target platform is chosen.
Camera angle, projection, distance, zoom range, rotation, and input behavior remain open. Perspective and orthographic approaches can be compared in a small test scene.
7. World design connections
The swamp can connect naturally to bayous, drainage ditches, river margins, levees, rural roads, farmland, and small settlements. Each environment should have a recognizable composition while sharing materials and geography.

Earlier planning proposed industrial, farming, central, riverside, and abandoned communities. These remain optional world concepts.

Potential environmental landmarks include a raised road, bridge, water-control structure, dock, isolated building, or distinctive tree group. Choose landmarks to support orientation and setting after the first scene establishes scale.

Flooding may be part of the setting without requiring a simulated flood system. Any changing water level or route availability needs a separate gameplay and technical decision.
8. Story, characters, and tone
The user subsequently identified the October 30, 2025 Mississippi Delta federal drug-trafficking and bribery sting as the story inspiration. See the separate case research for supplied allegations, source leads, and verification gaps. The player is confirmed as a dirty cop in a crime drama. Drug selling and runs, stealing from criminals, vehicle break-ins, and stash-house activity are confirmed gameplay direction. Degree of fictionalization, character biography, and plot remain open. Small towns connect through swamp lands, and the generated warm, misty town-and-swamp concept is the approved visual direction.

Confirmed story direction is an original Mississippi setting and identity. The protagonist is a dirty cop. Their identity, biography, plot, historical period, factions, enemy type, and ending remain open.

Before writing a story treatment, establish the dirty cop’s background, what they want, what prevents progress, and how the landscape affects the story.

Research local communities, livelihoods, architecture, and geography when creating specific places and characters. Use details grounded in the selected setting and period.

The quiet swamp reference can support several emotional tones. Horror, survival, zombies, crime, and supernatural elements remain undecided.
9. Gameplay design information still needed
Area	Decision needed	Why it matters
Core activity	Exact mission loop for the confirmed dirty-cop activities	Defines the first playable loop
Movement	On-foot movement, water access, vehicles, or boats	Determines traversal and world construction
Combat	Whether combat exists and how it works	Determines controls, animation, encounter space, and feedback
Progression	Skills, equipment, resources, or another model	Determines rewards and saved state
Missions	Objectives, structure, replayability, and failure	Determines content tools and testing
Water rules	Walkable, blocked, swimmable, or navigable areas	Determines navigation and visual cues
Player mode	Single-player or multiplayer	Affects architecture and scope
Persistence	What carries between sessions	Determines save requirements
Accessibility	Input needs, text size, remapping, visual and audio cues	Guides interface and control design
Platform	Devices, input methods, and minimum hardware	Establishes feasible rendering and interface budgets
Observed reference-game features, including extraction, bosses, and ability choices, remain observations until selected for Mississippi Delta.
10. Recommended first environment study
This is a proposal for validation, with size and technology to be agreed.

Build one compact swamp area with an open water pocket, a narrow channel, a reed island, a bank or raised path, several tree silhouettes, and a distant backdrop. Add a temporary character for scale and camera review.

Prepare two scene views from the same environment. Use the intended gameplay camera for readability and an environmental view for comparison with the swamp references.

Recommended order of work follows.
1. Confirm platform, engine, camera approach, and basic movement needs.
2. Block out water, banks, and a short route with simple geometry.
3. Check scale and navigation from the gameplay camera.
4. Add a small, compatible vegetation and material set.
5. Establish water, sunlight, fog, and value balance.
6. Add ambient motion and sound after the composition works.
7. Review the scene with the user and record specific changes.
8. Measure performance on the selected target hardware.
9. Add gameplay only after its scope is agreed.
This study does not require building the entire proposed world.
11. Environment review checklist
- [ ] Water and reed shapes resemble the supplied visual direction.
- [ ] Irregular channels connect visibly through the scene.
- [ ] Trees have varied silhouettes and spacing.
- [ ] Floating vegetation and muddy margins provide surface variation.
- [ ] Foreground, middle distance, and background have distinct depth.
- [ ] Sunlight and mist create atmosphere without hiding the play area.
- [ ] The player remains visible against representative backgrounds.
- [ ] Traversable and blocked areas are distinguishable.
- [ ] Materials and character styling feel coherent together.
- [ ] Repetition and visible intersections have been reviewed.
- [ ] Actual assets have been checked for ownership and compatibility.
- [ ] Performance has been measured on the agreed hardware.
- [ ] User feedback and remaining issues have been recorded.
These are future review checks. No environment implementation or visual validation has been completed by writing this document.
12. Technical planning and asset inventory
Select the engine and target platform before setting numerical rendering budgets. Track frame time, vegetation overdraw, shadows, water cost, fog cost, texture memory, and load time in a representative scene.

Candidate optimization techniques include vegetation instancing, distance culling, levels of detail, simplified distant trees, and reduced shadow cost. Their usefulness depends on the chosen renderer and hardware.

For every asset under consideration, record its name, source URL, vendor, owner, license, supported engine/version, scale, material dependencies, texture sizes, collision, levels of detail, and known limitations.

The “Swampy forest” display is a visual reference. No asset pack has been selected or verified from that image.
13. Sound and interface proposals
A swamp sound study could combine water movement, insects, birds, wind in reeds, and footsteps appropriate to mud or a raised path. Select species and seasonal details through research. Music direction remains open.

Interface studies should test text and icons against pale water glare, dense vegetation, and fog. Establish a common typography, spacing, contrast, and feedback system after the gameplay information is known.

Any combat, warning, or mission feedback should be evaluated in motion once those systems exist.
14. Documentation and source organization
The user has accepted the following intended organization. Existing world documents retain their current paths.
Location	Purpose
README.md	Project overview, document links, and run instructions when a build exists
docs/vision.md	Shared direction and detailed environment brief
docs/story/	Characters, setting, storyline, and narrative proposals
docs/design/	Gameplay, combat, progression, and mission specifications
docs/world/	Towns, roads, terrain, waterways, and environment planning
docs/development/	Decision records, milestones, tasks, and validation results
references/	Selected source notes and approved reference files
game/	Future game project and source code
.gitignore	Generated files, local material, and other exclusions
Create supporting folders as they receive content. A future decision record should capture the decision, reason, alternatives considered, dependencies, and what evidence would warrant revisiting it.
15. Decisions needed before implementation
The first decisions are target platform, engine, camera behavior, player activity, and the scope of the first playable area. These determine which technical systems and assets are useful.

Further decisions include period and story premise, character appearance, water traversal, final world scale, weather scope, performance targets, and asset selection.

Resolve decisions in manageable groups. Record confirmed answers in project context and the relevant design document so later work can rely on them.
16. Sources and current limitations
- Current project context.
- Existing reference notes.
- Legacy road-network guide.
- Five-town layout draft.
- Matt Wolfe reference video, previously identified in project notes.
- Seven swamp images supplied by the user in this conversation.
The video has not been freshly reviewed for this document. Its summary follows the existing project notes and the user's stated presentation direction. The swamp analysis comes from the supplied images.

The seven images are described here but are not embedded because this task has no local file paths or downloadable file identifiers for them. Add the original files and source details to references/ when available, then link them here.

The document captures the information currently available and identifies the remaining requirements. It does not establish an asset purchase, a selected technology stack, a finished design, or tested game behavior.