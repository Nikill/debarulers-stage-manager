# Debarulers Stage Manager, prototype v0.1

A Max for Live panel for driving the scenes of your Ableton set: big song name and BPM, clickable setlist (a cover flow on stage, the whole list on one screen in edit mode), previous, next, restart and stop, plus a setlist editor (song name + BPM) and a built-in Pro Tools-style click.

![Stage Manager panel](docs/panel.svg)

*Preview drawn from the patch layout by `render_ui.cjs` (`node render_ui.cjs`), not a Max screenshot.*

**A ready-made `.amxd` is built by GitHub Actions** (`build_amxd.cjs`, no Max needed): download `Debarulers-Stage-Manager.zip` from the latest Release, or the build artifact of any Actions run. The `.amxd` is frozen: it is the only file you need. Target: Live 11/12 with Max for Live (Max 8 or later). The logic was checked by simulation and the patch wiring verified; behaviour and rendering inside Live/Max still need to be validated on your Mac.

## Install from a build

1. Take `Debarulers-Stage-Manager.amxd` from the zip (or `dist/`) and put it anywhere, e.g. your User Library.
2. Drag it onto the MIDI track that plays the click, **as its instrument, outside any Rack**. It replaces the Drum Rack: the device synthesises the click itself (C1 = accent, any other note = beat).
3. Click **OPEN PANEL**, then REFRESH if needed. Save the Ableton set.

To build locally: `node build_amxd.cjs` writes the frozen `dist/Debarulers-Stage-Manager.amxd`, with `stage_click.js` and `setlist_ui.js` (the setlist view) embedded in it. Pushing a `v*` tag attaches the zip to a GitHub Release.

## Manual install from the Max editor (fallback)

1. Unzip the folder and keep it somewhere permanent, e.g. Documents/Debarulers-Stage-Manager. Keep `stage_click.js` and `setlist_ui.js` next to the future `.amxd` file.
2. In your Ableton set, drop an empty **Max Instrument** on the MIDI track that plays the click, in place of the Drum Rack and outside any Rack. Only one instance is needed.
3. Click the device's edit button to open Max. In Max: File > Open, pick `Debarulers-Stage-Manager.maxpat`. Switch to Patching mode if presentation hides the objects, unlock the patch (`Cmd + E`), then select all and copy (`Cmd + A`, `Cmd + C`).
4. Go back to the empty Max Instrument window opened from Live. Switch to Patching mode, unlock, select and delete its objects, then paste. The supplied patch already contains `midiin`, `plugout~` and `live.thisdevice`.
5. Save this **Max for Live device** with Save As, as `Debarulers-Stage-Manager.amxd`, **in the same folder as `stage_click.js` and `setlist_ui.js`**. Close the editor. Reload the saved device on the click track so the API and script lookup initialise. Do not just rename the `.maxpat` to `.amxd`.
6. Click **OPEN PANEL**. If needed, click REFRESH. The floating window shows the tracked track name at the bottom. Save the Ableton set.

Once validated, you can freeze the device from Max to embed its dependencies. Until it is frozen, keep the two `.js` files next to the `.amxd` and share them together.

## Building the setlist

At the bottom of the panel, type a song name and its BPM:

- **ADD SONG** inserts a scene right after the last song (empty scenes stay below), named after the song, with its tempo enabled, and creates a looped one-bar 4/4 click clip on the tracked track: C1 (accent) on beat 1, C#1 on beats 2-4.
- **TAP** (next to the BPM field) sets the BPM by tapping on the beat: from the second tap, the average of the last 8 taps goes into the BPM field and the status line. A pause of more than 2 seconds starts a new count.
- **ACCENT ON / NO ACCENT** picks, per song, whether beat 1 is accented. ADD SONG and UPDATE CURRENT write it into the song's clip: the first beat of every 4/4 bar becomes C1 (accent) or C#1 (plain). Other notes are left alone.
- **UPDATE CURRENT** renames, re-tempos and re-accents the song shown at the top.
- **ACCENT 1** on the device face (next to OPEN PANEL) is the global switch, saved with the set: off, every song plays without accent whatever its clip says.

In concert mode the setlist is a cover flow: the current song big in the middle, the 2 previous songs on the left and the 2 next on the right, under a `SONG 3 / 12` counter with a progress bar through the set. The BPM is centred in the header (smaller for decimal tempos and GLOBAL), with a manual setlist timer to its right and the current wall-clock time in the top-right corner. The timer button reads **START**, then **PAUSE** while the timer runs and **RESUME** when it is paused; **RESET** returns it to `00:00:00`. The time shows white while running, amber when paused (`TIMER / PAUSED`) and dimmed at zero. The first START also launches song 1, but only when nothing is playing and outside edit mode: started during a song, or after a RESET in the middle of the set, it only starts counting. REFRESH keeps the timer running. Click a card to launch that song. The arrows ◀ ▶ above the cards scroll through the setlist without launching anything (the current song stays green, the counter says which song you are viewing); the view comes back to the current song as soon as a song is launched. **FIRST SONG** goes back to the top of the setlist: when stopped, song 1 becomes the current song and START plays it; during playback, it only scrolls the view. In edit mode the transport buttons (PREVIOUS, STOP, START, NEXT) and the Next line disappear and the whole setlist takes their space, without pages: 2 columns up to 16 songs, 3 up to 24, one more column per 8 songs beyond (rows get smaller as the list grows).

To reorder or delete songs from the panel, stop playback and turn on **EDIT SETLIST**. The panel goes "On Air": red-orange frame around the window, red-orange status line and EDIT ON button, selected song in red-orange. Clicking a title then only selects it, without launching it:

- **Drag a title** onto another position to move the song there, with its parts. Songs in between shift by one place; empty scenes stay between the same positions. Release outside the list to cancel.
- **Single-click** selects a song and puts its name in the text field for direct updating; **double-click** selects and prepares a song for renaming there.
- **MOVE UP / MOVE DOWN** swaps the selected song with the previous or next song: their clips on every track, name, tempo, time signature and color. Empty scenes in between stay where they are.
- **DELETE** removes the selected song's scene, with its clips on every track, like deleting the scene in Live. Press it twice within 4 seconds to confirm.

Edit mode never launches a song: titles, the keyboard shortcuts and the timer's START only select songs (or start the timer). It can be turned on during playback to look through the setlist: the selection then stays where you put it instead of jumping back to the playing song, but MOVE, DELETE and dragging wait until playback is stopped.

Turn EDIT SETLIST off before the gig so titles launch songs again. Each edit is several steps in Live's undo history. You can still drag or delete scenes in Live; the panel follows on its next rescan. Other time signatures: edit the clip in Live, or import them from a setlist file.

## Setlist file (EXPORT YAML / IMPORT YAML)

The setlist travels as a YAML text file, the same one as the web version of the Stage Manager on the Debarulers site: prepare a setlist in the browser and import it into Live, or export the set from Live and rehearse with the web version.

```yaml
version: 1
accent: true              # global accent (ACCENT 1 on the device face)
songs:
  - name: Stream
    bpm: 120
  - name: Fantasy
    bpm: 135
    bars: 16              # bars before the next part (leave out to loop)
    accent: false         # no accent on beat 1 (default true)
    parts:
      - name: Bridge
        bpm: 90
        beats: 3          # beats per bar (default 4)
```

- **EXPORT YAML** (next to the hint line) asks where to save and writes every song of the setlist: name and tempo of its scene (Live's tempo for a scene without one), beats per bar from the scene's time signature (otherwise the click clip's), the accent from beat 1 of the click clip, its parts, and `bars` for a click clip longer than one bar. `.yaml` is added to the name if needed.
- **IMPORT YAML** reads a file and builds the setlist from it, with playback stopped. It never deletes anything: a song of the file found in the set (same name) is updated in place, with its clips on the other tracks; a song that is not there gets a new scene and click clip. The setlist is then put in the file's order. Songs of the set that are not in the file stay after the imported ones, and parts beyond those of the file stay at the end of their song; the status line says how many.
- For each song and part, the import sets the scene's name, tempo and, when it is not 4/4, its time signature, and writes a looped click clip of `bars` bars (one bar without `bars`) of `beats` beats, C1 or C#1 on beat 1 per the song's accent. A click clip that already matches is left as it is, so importing the same file twice changes nothing. Other tracks are never written to.
- A file with a mistake is refused before anything changes, with the line or the song at fault in the status line (for example `YAML line 3: unexpected indentation`). BPM: 20 to 999. Beats: 1 to 16.
- The global accent of the file sets ACCENT 1 on the device face.

Each import is many steps in Live's undo history: save the set before importing.

## Keyboard shortcuts

With the panel window in front (click it once), the computer keyboard or a page turner pedal drives the panel:

| Key | Concert mode | Edit mode |
|---|---|---|
| → or Page Down | NEXT | Select the next song |
| ← or Page Up | PREVIOUS | Select the previous song |
| Space | START, or STOP during playback | STOP during playback |
| Home | FIRST SONG | Select the first song |
| Esc | STOP | STOP |

Keys typed in the song name field stay text: they do not trigger shortcuts. When Live's window is in front, Live keeps its own shortcuts and the panel ignores the keyboard.

## Songs with tempo or time signature changes

Split the song into parts, one scene per part, and let them chain:

1. The song's first scene is a normal song (name, tempo, click clip). Right below it, add one scene per following part, named with a leading `+`, e.g. `+Bridge`. With the song shown at the top of the panel, typing `+Bridge` and its BPM then ADD SONG creates that scene with its tempo and a one-bar click clip, after the song's last part. A setlist file with `parts` (see above) creates all of this at once.
2. Give each part scene its tempo and, if it changes, its time signature in Live's scene settings. Edit its click clip to match (signature, notes).
3. Make the click clip of every scene of the song except its last part as long as that part, e.g. 16 bars (with `bars: 16`, IMPORT YAML does it). When such a clip reaches its last bar, the panel launches the song's next part, which Live starts on the next bar: keep Live's global launch quantization at 1 Bar. A one-bar clip loops until you press NEXT, and the last part loops too, so the song never runs into the next one. A scene Follow Action **Next** set in Live (Live 11 or later) still works: it lands on the same scene at the same time.

Every part needs its own clip on the click track: a scene launch stops the track's clip when its slot is empty, and the panel follows the click track.

On the panel, a song with parts is one line (`3 parts`). While it plays, the status shows `PART 2 of 3: Bridge` and the BPM follows Live. START, NEXT, PREVIOUS and the titles launch songs from their first part. In edit mode, MOVE and DELETE act on the song with all its parts. UPDATE CURRENT edits only the song's first scene; edit parts in Live. A `+` scene that does not sit right below a song or its parts (e.g. after an empty scene) is ignored.

## The click sound

The device synthesises a short sine blip modelled on the Pro Tools click, so no sample file (and no Avid sound) is needed. It plays on the clips' notes: C1 = accent (1760 Hz), any other note = beat (1320 Hz), so existing click clips keep sounding. To retune, edit the `cycle~` frequency or the decay length (`1, 0 60` = 60 ms) in the top patcher in `Debarulers-Stage-Manager.maxpat`, then rebuild.

## Preparing the set

- Keep your existing click track and looped MIDI clips.
- One scene per song, with its name and its BPM enabled in the scene settings.
- Only scenes with a clip on the click track are in the setlist: empty scenes (like Live's default ones) are hidden.
- Disable Follow Actions on clips, and on scenes except between the parts of a song (see above), to keep song changes manual. Only songs with parts use click clips longer than one bar to chain; a song without parts can have a click clip of any length.
- Set clips to Trigger mode, Loop on and Legato off so they restart from the beginning.
- The panel respects Live's and the clips' launch quantization. During playback a launch may wait for the next bar; the screen shows PENDING. It does not impose a different quantization.
- Do not arm other tracks; a scene launch fires all its clips, just like Live's scene button. The device targets your click set, not a recording session.
- The click comes out of this track: route its output to the in-ears as before. The device changes neither volumes nor routing.

## Usage

| Control | Result |
|---|---|
| START / RESTART | Launches the current scene, including after a stop. |
| NEXT | Launches the next scene in a single press. |
| PREVIOUS | Launches the previous scene in a single press. |
| STOP | Immediately stops all Session clips, cancels pending launches and stops the global transport. |
| Click a card / title | Launches that song (selects it in edit mode). |
| ◀ / ▶ | Concert mode: scroll the cover flow one song, without launching. |
| FIRST SONG | Back to song 1: makes it current when stopped, only scrolls the view during playback. |
| Drag a title | In edit mode, moves the song to where it is dropped. |
| REFRESH | Rescans scenes, or retries the connection after install. |
| ADD SONG | Creates a scene + click clip from the name and BPM fields. |
| TAP | Tap tempo into the BPM field for ADD SONG / UPDATE CURRENT. |
| TIMER START / PAUSE / RESUME | Starts, pauses or resumes the setlist timer; its first START also launches song 1 when nothing is playing (not in edit mode). |
| TIMER RESET | Resets the setlist timer to `00:00:00`. |
| ACCENT ON / NO ACCENT | Per-song accent used by ADD SONG and UPDATE CURRENT. |
| UPDATE CURRENT | Writes the name, BPM and accent fields to the current song. |
| EDIT SETLIST | Edit mode (red-orange frame, whole setlist on screen): titles select instead of launch, drag to reorder; needs playback stopped. |
| MOVE UP / MOVE DOWN | In edit mode, moves the selected song one place. |
| DELETE | In edit mode, press twice to delete the selected song. |
| Keyboard | → ← / Page Down Up, Space, Home, Esc: see Keyboard shortcuts. |
| EXPORT YAML | Saves the setlist to a YAML file, readable by the web version. |
| IMPORT YAML | Builds the setlist from a YAML file (web version or EXPORT YAML), playback stopped; never deletes. |
| ACCENT 1 (device face) | Global accent on/off for every song. |

For the first song, click its title or use START if the right song is already shown. The device never starts anything on load.

The panel follows the `playing_slot_index` of its host track: if you launch a scene from Live, its title becomes the current song. When stopped, it keeps the last song so NEXT still works. Live's automatic selection of the next scene therefore does not shift the panel.

At the ends of the list, previous/next do not wrap. A 400 ms guard limits double presses. While a launch is pending, other launches are ignored; STOP cancels it.

The BPM shown during playback is Live's; when stopped, it is the scene's configured tempo. GLOBAL means the scene has no active tempo and inherits the global tempo. Set its tempo in Ableton to get the song's own BPM.

## Validation in Live before a gig

1. Launch the first song: check the click and its BPM.
2. STOP then NEXT: the second song must start at its tempo with no extra action.
3. Test PREVIOUS, START and clicking a title directly.
4. Launch a song directly from Live's grid: the panel must follow it.
5. Check STOP during a quantized launch, and the first/last song limits.
6. Save, close and reopen the set: no click must start on open; the panel must reconnect.
7. If you use a setlist file: EXPORT YAML, then IMPORT YAML of that same file must change nothing. A song with a part of several bars must move to that part by itself.

If the panel stays empty, open the Max console and look for a `js` error. If the message asks for a MIDI track, move the device directly onto the click track, outside any Rack. Once the device is saved in the right place, remove it and load it again.

## Technical references

- Scene API: https://docs.cycling74.com/apiref/lom/scene/
- Transport and stop: https://docs.cycling74.com/apiref/lom/song/
- Track and playing_slot_index: https://docs.cycling74.com/apiref/lom/track/
- Max for Live interfaces: https://docs.cycling74.com/userguide/m4l/live_userinterfaces/

The supplied tests use a simulated API. They do not replace audio, visual and integration validation in Ableton.
