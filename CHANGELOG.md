# Ripper changelog

## December 23, 2026 · Local sound recording preparation

- Decodable local one-shots and non-stretched loops now use the shared audio clock, including restored WAV/FLAC/MP3 and late or arranged hits. Prime referenced local sounds before arming export; retain a bounded cache and native fallback for long or pitch-preserving stretched media. Avoid repeatedly writing unchanged native playback settings. The status identifies native local fallbacks; real capture retest required.

## December 23, 2026 · Restored WAV timing

- Local WAVs reopened from song archives, custom kits and the media shelf retain decoded audio-clock eligibility and warm the sample buffer. Existing one-shot scheduling rules remain; this does not change loop/stretch timing or streaming video.

## December 23, 2026 · Clearer sequencer selection

- Edit focus, selected cell ranges and checked rhythm/groove lanes now have stronger, distinct indicators. Cyan range highlights include empty and filled steps, lane headers and the ruler; amber previews show where a copied block will replace cells. The selection status shows lane(s), step range, cells and hits without clipping. Playback range and all gestures are unchanged.

## December 23, 2026 · Direct sample-to-lane drops

- Drag an audio file, a sample shelf sound, or a public direct HTTPS audio link onto a sequencer row. The entire destination row highlights. Existing step timings and numbered cues stay; a matching loaded bank sound is reused, otherwise an unused unreferenced pad is allocated. If no pad is free, replacing a shared pad requires confirmation.
- Fixed the direct URL drop adapter and Ctrl+Shift+S shortcut in the Studio browser. Normal Drive share pages still require a provider picker or a synced folder, not a direct stream.

## December 23, 2026 · Studio recording load and export styling

- Studio uses a separate updated recorder: one encoder (MP4 preferred, WebM fallback at setup), one paced output canvas, direct capture of the live output including ticker/VFX/text, and no extra source-switch frame hold. Expensive hidden editor redraws are skipped during capture; clip timing rebases instead of silently omitting steps and reports delays.
- Portrait and square export fillers use broadcast red, current brand typography and no duplicate scrolling ticker; Original/9:16/1:1/16:9 and existing filler choices remain. Low-load WebM remains available. Old Beat Lab/UX recorder is unchanged.

## December 23, 2026 · Cue gain, alignment and clearer transport

- Each audio cue and each video lane cue has independent 0–100% gain; multiplied by existing mixer/master levels, copied with the cue. Named saves, archive and share state retain nondefault gains.
- Align sets signed ±100 ms per sequencer lane. Negative values advance a lane relative to the others by shifting the common reference time; decoded local one-shots use the shared audio clock, native/streaming playback remains best effort. Auto/default 0 uses normal engine timing; no claim of automatic YouTube latency measurement. Cues and groove remain independent.
- Wider sequencer playback buttons, solid accent and explicit playing state; Ctrl+Shift+S (or Cmd+Shift+S) saves the current named local song while the editor receives the shortcut.

## December 23, 2026 · Local projects and sample shelf

- Save local / Open local: named browser-only projects preserve arrangement and local audio/video assets using the existing archive format. Quick Save updates the active named project; Save as new keeps a separate version. Missing local files block overwriting a save. Direct cloud URLs remain linked; local image files still require relinking. Keep an archive backup for portability.
- Expand the Sample shelf in Sources; browse/search existing banks, drag sounds onto any A–X slot or select a destination and click. My Cloud links and external direct HTTPS audio drops use the existing linked media loader. Google Drive sharing pages are not direct audio files. No authentication or upload is added.

## December 23, 2026 · Crisp independent overlays

- Text and VFX have device-local FX resolution Low (up to 480 px), Auto (native pixel density, capped at 2560), High (supersampled, capped at 3840). Video Low-Fi no longer downscales or freezes overlays. Reduced-motion preference still freezes VFX.
- Tickers now render at the active monitor pixel density, refreshing every display frame rather than 15 FPS in Low-Fi. Cache scrolling text instead of rasterizing it each frame; re-render it directly at export resolution.

## December 23, 2026 · Single sequencer and song workspace

- Retired the separate Arrange tab in Studio and the editor popout. Song order remains directly above the sequencer; use Song settings for repeat count, song looping, export, pattern/bar audition, saved-pattern management and the demo. Replace a song part from its options menu. Previous arrangements and remix links use the same schema; legacy Arrange navigation resolves to Sequence.

## December 23, 2026 · SVG / OBJ VFX imports and broadcast red

- In Studio, any VFX cue can import a local SVG outline or OBJ wireframe and animate it with Rotate, Pulse or Orbit. Built-ins can be restored. Imported geometry is bounded (64 KB input, max 128 vertices / 192 edges per cue and shared aggregate limits); SVG executable or external markup is rejected, OBJ materials are ignored. No texture, text/font or material import.
- Geometry is embedded as compact normalized vertices/edges in songs and share links. Overlarge shortlinks fall back to the full link or archive. No raw file is uploaded.
- The default interface accent is now the darker broadcast red from the design study, with white on red controls. Existing tracks, other themes and output graphics retain their colors.

## December 23, 2026 · Red Studio accent

- Default Studio and Visual Lab interface accent changed from lime to red. Source, track, cue, and bar-set colors remain unchanged; existing optional color themes and output graphics remain available. No engine or layout change.

## December 23, 2026 · Groove templates and visual tracks

- Groove: Straight plus 12 timing/accents templates (MPC-inspired swing, triplet/eighth shuffle, laid-back, pushed, loose hip-hop, garage, broken beat and humanized ghosts). Apply at 0–100% globally or to checked sequencer lanes. The notes, sources and tempo stay unchanged; decoded WAV timing is scheduled on the audio clock, while streamed video trigger timing is best effort. Visuals and master FX remain on-grid.
- Studio now includes all eight 3D geometry VFX cues. Fresh sessions dedicate the last three lanes to TXT, IMG and VFX; **+ Visual tracks** assigns missing types only to unused lanes, protecting existing patterns and saved song parts. VFX layers over text or image; simultaneous text and image retain existing lane priority.
- Studio full and short links now support the new visual events and saved groove profiles without changing existing remix URLs. Visual Lab remains available separately with its existing full-link workflow.

## December 23, 2026 · Studio and Visual Lab

- **[Ripper Studio](https://bomb20-ship-it.github.io/ripper/ripper-studio.html)** is the primary working editor. The original `ux.html` and `beat-lab.html` links remain available; old remix URLs retain their original format.
- Inline Song order above the sequencer; 242 rhythm templates, with selected lanes keeping their instruments and project BPM. Separate Arrange controls remain available.
- Always-open cue zoom, draggable vertical scroll rail, a Low-Fi single-preview mode, and eight editable TXT and IMG cues. Top and bottom pirate tickers are optional. Low-Fi cannot guarantee a fixed YouTube resolution.
- **[Visual Lab](https://bomb20-ship-it.github.io/ripper/ripper-visual-lab.html)** is a separate public experiment with eight sequenced geometry effects. Uses full links for now.
- Alt-drag one numbered video or sound cue directly onto another to copy its position and replace the target, without changing the original cue or sequencer notes. Drag Copy provides the same gesture without Alt; undo restores the target. Existing timeline-marker gestures are unchanged.

## Clean up live audio FX routing

- Saturation processes one full-band signal rather than mixing delayed and undelayed dry copies. Tempo changes retime the echo under a short wet-only fade.

## Minimize and restore Studio panels

- Use the minus in panel headers and restore panels from the Panels bar. Collapse all can restore the previous layout or expand every panel. The Editor and Live Output windows have Minimize/Restore without stopping playback. Open the editor pop-out from the Sequence or Arrange header.

## Optional editor pop-out

- Move Sequence and Arrange into one editing window without a second transport or audio engine. Docking restores both panels to the main page.

## Manual Source BPM and vertical fader

- New YouTube sources start in Manual source BPM at the current tempo; saved sessions keep their own choice. Clip faders use 1 BPM steps; Alt changes the increment to 0.1 BPM.

## Cue map: source starts are not saved cues

- Bare YouTube links no longer show an unsaved 0:00 position as a cue in the overview or zoom. An explicitly saved 0:00 cue still works.

Dates are release dates, not version numbers. **Main** is the regular build; **Preview** is opt-in. **Pilots** are separate from both.

## December 18, 2026 · Save, copy and move bar sets and steps

- Save Bar Set separates **Save as new bar set**, **Save** (update the selected set), and **Copy to** (duplicate a saved set without reading the current grid). Drag moves or swaps bar sets; Alt-drag copies to an empty slot.
- **Move / Copy** in Sequence moves individual steps with drag or copies them with Alt-drag. Copy Step and Paste Step also work without dragging. Transfers leave occupied destination steps unchanged.

## December 18, 2026 · Signal Relay arrangement

- Open `ux.html?song=signal-relay` to go straight to Arrange with the song loaded, without overwriting a saved default or starting playback.
- Load Signal Relay from Arrange: four two-bar sections at 118 BPM, repeated twice each, with original video cuts and a different drum groove per section. The 16-bar song loops back to the intro.

## December 18, 2026 · Click Arrange slots to play

- Saved sets use the same color in the slot picker and Arrange. The active slot gets a Playing label and a now-playing readout.
- Click a filled slot to loop just that set; click again to stop. Selecting a set or bar in the audition menu plays it immediately. Assignment and Play arrangement still work separately.

## December 18, 2026 · Paint immediately on a new lane

- An untouched lane starts with Cue 1; edited lanes keep their own brush. Erase is a temporary toggle for the selected lane and switches off when you change lanes.

## December 18, 2026 · Highlight the bar-set workflow

- Save Bar Set is the primary action above the sequencer; Arrange sits alongside it in the same Bar sets group.

## December 18, 2026 · Bar-set slots and a clearer beat grid

- Save Bar Set shows eight numbered slots at a time, with arrows for slots 9–16. See saved names and lengths before choosing where to save. Replacing a saved set asks for confirmation and keeps its Arrange assignments.
- Drag saved sets to move or swap. Hold Alt while dragging to copy to an empty slot. The move/copy menu also works across pages and on touch. Moving or swapping preserves what Arrange plays.
- Sequence now marks Bar 1 and Bar 2, groups steps into beats, and labels the video cue and audio controls. The loop bracket and step jump still work independently.

## December 18, 2026 · Sticky lane paint choices

- A lane remembers the video cue, one-shot or loop event you pick for it. Click its label before choosing; return to that lane or click one of its steps to reuse its choice. Erase remains a temporary tool. Choices follow saved sessions and shared remixes.

## December 18, 2026 · Drop files onto Loop G or H

- Drag local audio onto Loop G or H in the Audio Bank, Sample Bank, or sequencer palette. One-shots A–F and loops G–H are labeled separately. The drop loads the file into that slot without changing the pattern or project tempo.

## December 18, 2026 · Click to jump in Sequence

- Click the step ruler above the grid to jump to a step inside the loop. If stopped, Play starts there; if running, the next tick plays that step. This changes neither hits nor the loop bracket.

## December 18, 2026 · Sequencer loop bracket

- Drag the bracket handles above the step numbers to loop any selection, from one step to both bars. Drag the middle to move the selection without resizing. Arrow keys move a focused handle; Shift moves it by one beat.
- The selected range follows the remix link and can be saved as a bar set or recorded as a loop. The Full button restores the two-bar range.

## December 18, 2026 · Share cloud drum kits

- New short and full remix links restore the exact public 606, 808 and 909 samples, even if you mix kits across pads. My Cloud URLs and local files are not included.

## December 18, 2026 · Cue Map selection

- Selecting a video now opens cues for a lane that plays it in the current range, before falling back to an unused lane. Cue edits still belong to individual lanes.

## December 18, 2026 · Cloud sample playback

- **[Cloud Kits](https://ripper-cloud-kits.davidskiba.chatgpt.site):** All 78 sounds in the 606, 808 and 909 kits now stream from a separate cloud file host. The audio samples were not added to GitHub.
- **[Main Ripper](https://bomb20-ship-it.github.io/ripper/ux.html):** Open **Studio → Audio Bank → Cloud Kits** to switch kits without changing the pattern or BPM.
- **My Cloud** accepts up to six direct HTTPS audio URLs from a host that allows browser playback. Google Drive sharing pages and private cloud files aren’t supported.

## December 18, 2026 · Main update

- **[Main Ripper](https://bomb20-ship-it.github.io/ripper/ux.html):** Released sticky controls, video pads and optional Record Hits, cue dragging, sequencer paint, and the full spectrogram tools (Freeze, cursor, demo and PNG export).
- **Google Drive kits:** In **Studio → Sequence → Sample Bank → Google Drive**, switch between 606, 808, 909 and My Drive without replacing the sequence or changing BPM. The WAVs stream from Google Drive; no samples were added to the repository.
- **My Drive:** Paste up to six public audio file links to fill A–F. Links for your kit are kept in your browser. Private Drive files and whole-folder links aren’t supported in this release.
- The standalone spectrum page and the editing preview are still available. Experimental social-clip visualizations and stem separation are not part of this release.

## December 18, 2026 · Preview release

### Preview

- **[Spectrum workspace](https://bomb20-ship-it.github.io/ripper/ripper-spectrum.html):** A separate HTML entry point opens straight to the spectrogram. It never starts tab capture automatically.
- **Spectrogram:** View the last eight seconds of the full tab mix, with optional video cue markers and frequency and dB ranges. Markers show when Ripper triggered a cue, not when the sound reached the capture.
- **Freeze and inspect:** Hold a snapshot without interrupting playback. Click or tap the plot for approximate time, frequency, level and nearby cue. Use **Try demo** for sample data without tab-audio permission.
- **PNG export:** **Preview PNG → Download PNG** saves labeled axes, visible cue markers and any cursor readout. A 1500 × 1048 demo PNG was downloaded and validated in Chrome. Live capture still requires a supported desktop browser and tab-audio permission.
- **[Editing workspace](https://bomb20-ship-it.github.io/ripper/ux-dock-preview.html):** Sticky top and bottom controls keep modes, presets, Share Remix, playback and shuffle within reach. Pads trigger Videos 1–4 by tap or Q/W/E/R. Optional Record Hits writes into empty steps without overwriting existing ones.
- **Gestures:** Drag cue markers in the overview or Zoom; hold Shift for finer movement. Paint or erase sequencer steps by dragging, with one Undo per stroke. Touch scrolls by default; enable **Touch Paint** to edit by swiping. Android gestures have not been tested end to end.

### Main

- **[Ripper](https://bomb20-ship-it.github.io/ripper/ux.html):** This preview pass did not change the main page.
- The [main Live Spectrum](https://bomb20-ship-it.github.io/ripper/ux.html?panel=spectrum) remains available for full-tab live bars and optional frequency and dB range controls.

### Not in this release

- Social clip visualizations and recorded-bar stem separation are separate pilots, not features of the public app.
