# Adaptive music

The player hears the score in the menu, on Main Street, during district driving and in the combat scenes. These are original synthesized sketches for a Southern Gothic crime score. They use a D tonal center, sliding pitches, brushed noise, low pulses and syncopated percussion. Instrument names describe the sound design. The score contains no commercial songs or instrument recordings.

[Studio guide](../../viewer/developer/music-studio.md) · [Implementation notes](../../viewer/music/README.md) · [Chapter One cue sheet](../story/chapter-01-the-last-delivery/music.md)

## How the music responds

| Section | Gameplay signal | Musical response |
| --- | --- | --- |
| 0 Patrol | Main menu, station, ordinary driving | Sustained tones and a sparse guitar-like phrase |
| 1 Investigation | Store, diner, envelope and ordinary leads | Extra pickup notes and a new bass movement in the sustained layer |
| 2 Tension | Garage lead, robbery, threat, ambient hostiles or an active call | Bass pulse and a crew motif when the crew is known |
| 3 Threat | A visible opponent aims or a traffic stop escalates | Brushed rhythm |
| 4 Gunfight | Recent gunfire or incoming hit | Kick and snare with a transition accent |
| 5 Reinforcements | A call for help, reinforcements or sustained fire | Distorted fifths and fills |
| 6 Showdown | A visible boss during high pressure | Accented lead above the crew rhythm |
| 7 Pursuit | District pursuit or a cleared escape route in the alley | Running rhythm and extra bass subdivisions at speed |
| 8 Resolution | Confirmed scene clearance, end of pursuit or Reception disposition | Percussion releases and the melody comes forward |

Resolution is an outcome, not a threat rating. A peaceful surrender can bypass the heavy arrangement. Audio never decides whether the scene is secure. Hidden opponents are excluded from the score's hostile count. The first four alley sections alternate between ambush and pursuit. The fifth uses the warehouse cue. If a pursuit fails, the quiet release does not imply an arrest.

A brief lull should keep the tension. Recent shots sustain combat for two seconds, and lower intensity normally waits another 2.5 seconds. An explicit clear takes precedence immediately in the director. The musical arrangement follows on the next beat. Low officer health filters the music and introduces a heartbeat. Radio and command events lower the score for 1.55 seconds. Dialogue panels pause the score. Music never attenuates the gameplay signals themselves.

## Crew identities

| Crew | Theme | Prototype sound |
| --- | --- | --- |
| Levee Kings | Blood on the Levee | Bent triangle lead with a blues passing tone |
| Black Bayou Reapers | Blackwater | Low, widely spaced sine notes |
| Gator Boys | Something in the Marsh | Short, high, irregular plucks |
| Piney Woods Outlaws | Freight Train Coming | Repeating sawtooth rhythm |

The combat roster currently uses the Levee Kings. Other crew identities are available in the studio and can enter through the Picture House roster. Crew music is not evidence of guilt. A new theme does not introduce new battles, characters or territory. On Main Street, bribes and law suspicion detune the sustained harmony and add a dissonant note. This is an artistic response to existing saved values and does not alter the save.

## Settings and limits

Use the Music slider in menu settings, Atmosphere & HUD, combat briefing or district driving. Zero stops music while effects continue. Music passes through the scene's existing sound output, so muting that output also silences music. The preference is local to the browser storage available to the current page. Audio begins after a user gesture.

Each page or embedded encounter owns a separate audio clock. Beat alignment is local to that scene. Changing pages or entering a new arena restarts the arrangement. Swamp Run and character animation previews retain their previous audio. Dedicated dialogue buses, recorded instrument stems, seamless clock handoff between arenas and full campaign-specific compositions remain future work.
