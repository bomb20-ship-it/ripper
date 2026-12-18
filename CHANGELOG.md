# Ripper changelog

Dates are release dates, not version numbers. **Main** is the regular build; **Preview** is opt-in. **Pilots** are separate from both.

## December 18, 2026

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
