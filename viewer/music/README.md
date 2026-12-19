# Adaptive score implementation

[Design rules](../../docs/mechanics/adaptive-music.md) · [Music Studio](../developer/music-studio.md) · [Chapter One cue sheet](../../docs/story/chapter-01-the-last-delivery/music.md)

## Signal path

1. The game owns its existing Web Audio context and output. The [player adapter](player.js) attaches a Music control to the scene, remembers the gain under `delta.music.volume.v1` and creates the score after audio unlock. Main Street passes the volume into the embedded frame and validates its source and origin on changes.
2. The [director](director.js) receives fresh gameplay observations. It produces a section index and holds intensity through brief gaps. On each update heat decays exponentially with a two-second time constant. A shot adds one, an incoming hit adds two and a blast adds five. Heat caps at nine. Four points, four visible opponents or a reinforcement signal select the heavy arrangement. A boss upgrades that section to showdown. Pursuit and a confirmed clear take priority in that order.
3. The [score](score.js) schedules short voices into eight gain channels. A shared low-pass filter and music gain feed the scene output. Shot effects, orders and ambience stay outside the music filter. A single delayed tap adds space to slide and gang notes.
4. The developer desk uses the same scheduler and mix. Its preview gain, mute and solo controls are local to that tab. The desk attaches analysers to the channels and output, while gameplay skips the visual metering.

## Clock and transitions

The clock is `AudioContext.currentTime`. At 96 BPM each 4/4 bar lasts 2.5 seconds. A 35 ms scheduler looks ahead 120 ms and queues sixteenth notes. The sequence repeats over eight bars with a variation in the second half. Late callbacks resume near the current audio time instead of playing a backlog of missed notes.

Changes in level, mute and solo take effect at a beat boundary. The chord progression and rhythmic pattern follow that level. A cue change switches the melodic phrase at the next bar. Channel gains approach their new values with a 93 ms time constant. A transition into sections 4–8 gets an accent. A blast can trigger a separate immediate hit with a 750 ms cooldown. A voice event ducks music to 28 percent of its selected level for 1.55 seconds. The audio timer restores gain even when a studio control is idle. Below 30 HP, the filter closes to 850 Hz and a double pulse sounds outside resolution.

Pause stops the scheduler and fades gain. Playback resumes at the next step. Studio Stop also discards the context and returns to the first bar. Short voices terminate themselves. Restarting a combat encounter resets the danger calculation. Closing an embedded encounter destroys its audio context with the frame.

## Adding content

- Add a unique cue key with a title, a studio audition level and exactly eight semitone offsets in `cues`. Play the cue through a real scene adapter and add a row to the cue sheet. Update the expected count in the library tests.
- Keep `themes` in the same order as `viewer/people/crews.js`. Add the rhythm, gain, timbre and phrase together when adding a crew. Do not infer identity from clothing. Use a null gang for unidentified groups.
- Keep shot, hit, radio and blast signals transient. Submit gameplay events before the combat event queue is cleared. Persistent signals include visible hostile count, health, pursuit, speed and whether the scene has cleared.
- For a future recorded arrangement, prepare phase-aligned eight-bar loops with matching starts and tails. Verify the rights to embed and redistribute each recording. Use the same musical clock and channel gains. The current implementation synthesizes every part at runtime.

## Verification

Run `npm --prefix viewer run test:town` for the director and core simulation. Rebuild the menu, development build and player archives before running the packaged checks listed in the [studio guide](../developer/music-studio.md). Test a quiet arrest as well as a shootout. Listen for repeated accents, click artifacts, timing drift, stuck ducking and orders hidden by the score.
