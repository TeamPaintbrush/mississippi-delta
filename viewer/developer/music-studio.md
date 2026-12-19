# Music Studio

[Download the developer ZIP](https://github.com/TeamPaintbrush/mississippi-delta/raw/main/viewer/developer/Developer-Cast.zip) · [View the desk](../../art/music-studio.jpg) · [Hear the encounter](../../art/adaptive-score.mp3)

Extract all four HTML files together. Open **Deputy.html → Developer Tools → Music Studio**, or open **music.html** directly. For local development use `npm --prefix viewer run dev` and the path `/developer/music.html`. The desk runs offline, requires a user gesture for playback and writes no game saves.

## First audition

1. Press **Simulate encounter**. Every five seconds the simulator submits a new situation to the director. It progresses from the station to investigation, tension, threat, gunfire, reinforcements, pursuit, showdown and resolution. It ends on A Clean Record and keeps playing until paused or stopped.
2. Choose **No Way Out** and **Showdown**. Switch the gang selector to compare all four motifs over the same arrangement. To hear a motif alone, press **S** on Gang motif. For a quiet exploration preview press Reset mix and select Patrol.
3. Press **M** to mute a part or **S** to isolate it. Solo can audition a part normally absent from a section. Solo takes priority over mute until released. **Reset mix** clears mute and solo. The meters display layer weights while stopped and measured audio peaks during playback.
4. Reduce health below 30 to hear filtered music and the double pulse. Raise Corruption to hear the upper harmony detune. **Radio call** demonstrates the music dip without playing dialogue. **Blast cue** plays the musical accent without the in-game explosion effect.
5. **Pause** keeps the position. **Stop** returns to the first bar. Choosing a cue or section ends automatic simulation. Manual section selection bypasses threat cooldowns. The Mix slider controls the desk only.

The digits beside 96 BPM show bar and beat. The sixteen lights follow scheduled subdivisions. The waveform monitors the combined output. A cue change can take up to a bar. The desk previews the score in isolation, so check gunfire and dialogue balance again in play.

## Packaged tests

From the repository root with Node, Python, Chromium and Playwright installed, run

```sh
npm --prefix viewer run build
npm --prefix viewer run build:developer
python3 tools/package-previews.py
python3 viewer/developer/music_test.py
python3 viewer/town/tests/music.py
```

The studio check accesses the packaged desk with networking disabled, measures the output waveform, checks silence after muting the layers and verifies the desk is absent from player ZIPs. The player check exercises the station, shop lead, pause, music volume, combat and vehicle pursuit. The optional `python3 viewer/developer/record_music.py` command requires FFmpeg and replaces the reference MP3 with a new capture of the studio's own output.

[Game rules](../../docs/mechanics/adaptive-music.md) · [Engine details](../music/README.md) · [Chapter One cue sheet](../../docs/story/chapter-01-the-last-delivery/music.md)
