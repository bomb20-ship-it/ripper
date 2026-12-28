# RIPPER LOCAL — Outlaw Mode experimental MVP
**Experimental only.** Based byte-for-byte on the Precision Beta release at GitHub commit 55c84c586bd9e7db4e7ac6ba8744d06f708dd077 (baseline blob 24674d7168ec09c47331a15ddd5b97995a7b3617). Main/stable/Precision Pages are not changed.

## Try it on your own Windows x64 machine
1. Install a supported/up-to-date FFmpeg **and FFprobe** and ensure both executables are available on PATH. The included Go binaries are cross-compiled, not signed or tested on Windows hardware; verify SHA256SUMS.txt. Do not execute if trust or hashes do not match.
2. Extract the entire ZIP into its own folder. Double-click `START-DEMO.cmd`. This opens a companion terminal and a tiny local demo website at http://127.0.0.1:4173/?precision=1&song=browser-save ; both bind only to loopback. Keep the two terminals open.
3. In Ripper: More Ripper tools (⋯) → Project import / export → Enable Outlaw Mode → Local media… . Check companion, enter the temporary pairing code from the companion terminal, press Pair. New browser session or expired code: restart the companion. Nothing is sent to Hetzner.
4. Choose Save Locally or Extract Audio, switch input to **Local file / official export**, select `demo/diagnostic-av.mp4` (the synthetic visual and test tone), confirm media rights, select WAV/MP3/MP4/WebM as applicable, and Run locally. The verified file is saved in the companion's private store, also offered as a browser download when under the 256 MiB browser cap.
5. Freeze test: load the same `diagnostic-av.mp4` using the regular V1 native file picker; stop transport and leave the clip editor. Right-click that source card or open Local media from Project, choose V1 → Freeze Pad → current local pad (or pick the same full, aligned file) → MP4, confirm rights and full original. It stages the result, checks original/video duration and complete project snapshot, then writes a pre-freeze Local Songs backup and a frozen Local Songs project. Reopen the frozen song after stopping the companion to test media persistence. **Real browser Freeze/reopen is not yet verified**, and the guard intentionally refuses any project where complete safe relink cannot be guaranteed. If refused, its output can still be imported manually as a local file.
6. Close both terminals when done. Reopen regular Precision Beta normally; Outlaw mode is opt-in/off by default.

The two diagnostic media files are original synthetic QA signals (not music or borrowed recordings). The separate demo serves only the experimental HTML and these fixtures and is intentionally asset-light; some baseline default kit/source presets reference existing repo assets and are unavailable locally here. To use the full original Ripper library, put the experimental HTML beside the existing repo assets in a locally authorized checkout and serve that folder independently on the configured exact origin; no production publication required.

## Linux x64
Install current FFmpeg/FFprobe through your distribution, extract, `chmod +x start-demo.sh bin/ripper-*-linux-amd64`, run `./start-demo.sh`, open the printed URL in Chrome. The launcher and companion Linux binaries were tested in the cloud command environment. The full browser pairing on physical Linux/Windows/Chromebook remains pending.

## Build from source
- Companion: `cd companion && go test ./... && go vet ./... && go build -o ripper-local .` (Go 1.22+, stdlib only).
- Demo server: `cd demo-server && go build -o ripper-demo .` (fixed static file allowlist, no proxy).
- Frontend: `python frontend/build.py --base /path/to/verified/ripper-studio-precision-audio-beta.html`; script checks exact baseline blob. Use prebuilt HTML if preferred. Run `node frontend/test.mjs` and `node frontend/test-freeze.mjs`.
- API: see API.md and companion/README.md. Only the exact origin is trusted; default companion origin is RIPPER's GitHub Pages HTTPS origin, local demo changes that explicitly. Do not allow arbitrary origins, expose the service on LAN, or port-forward it.

## Important limits
- Direct HTTPS file URLs require confirmation that media is original, public domain or otherwise allowed, gate recognized media extensions and public IPv4 DNS, pin validated IP, restrict content type/size, reject redirects and private endpoints. No generic webpage/HLS/DASH downloads. **No YouTube ripping**; select a lawful official export/download file from your machine instead. Embedded playback isn't download permission.
- 256 MiB input, 512 MiB companion output; browser retrieval cap 256 MiB. Maximum two hours, bounded jobs, capped 8 GiB/4096-file persistent store; see companion README. FFmpeg never receives raw remote URL or arbitrary command strings. Windows ACL and SmartScreen behavior untested. Use only a private store and patched FFmpeg.
- Freeze refuses source offsets/unknown duration, inactive video cue banks that would otherwise be lost, unavailable native assets/mixed incomplete archives, letter-channel video replacement, virtual instruments, busy playback/recording and concurrent edits. It will not silently change cue positions or the arrangement. The browser test of actual final native archive replacement/reload is pending; do not treat as release-ready.
- Chrome cloud UI successfully opened the corrected experimental dialog and accurately reported companion unreachable (a separate local port was not reachable from the cloud browser). The actual local companion and launcher worked in one process environment via HTTP tests. HTTPS-to-loopback browser permission and Windows actual playback still need real-device testing. No insecure proxy or production deployment added.

See TEST-REPORT.md for precise evidence and test scope.
