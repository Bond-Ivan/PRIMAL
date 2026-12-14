# Stage 10 — Audio asset manifest

Stage 10.2 delivery: **18 required production audio files installed** in `public/audio/` and registered in `src/audio/registry.ts`; 14 loops and four one-shots. The five P2 cues remain uninstalled and have no URLs. Source and rights details are in `AUDIO-CREDITS.md`; the build recipe is `scripts/build-stage10-audio.py`. Playback still defaults to off and loads only after an explicit gesture.

All files require an original recording/design or a documented license that permits website playback, editing, redistribution through the site, and the intended commercial use. Keep the source, author, license, attribution terms and proof of rights alongside the Stage 10.2 delivery. `R1` in every row means this full rights requirement. Film, game and other protected production audio without verified rights is excluded. Preferred delivery is optimized AAC in `.m4a` at 48 kHz, with a verified gapless loop for looped beds. Keep lossless masters outside the runtime bundle. Test Safari and Chromium decoding before activation.

## Required for Stage 10.2 — 18 files

| ID                  | Proposed file                 | Chapter / scene                | Purpose and character                                        | Duration | Seamless loop | Channel     | Format | Rights | Priority |
| ------------------- | ----------------------------- | ------------------------------ | ------------------------------------------------------------ | -------- | ------------- | ----------- | ------ | ------ | -------- |
| `dawn-wind`         | `audio/dawn-wind.m4a`         | 01 / open valley               | Wide, light landscape wind; calm, airy                       | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P0       |
| `dawn-herd`         | `audio/dawn-herd.m4a`         | 01 / distant valley            | Sparse distant animal presence, nonverbal and restrained     | 45–90 s  | Yes           | Creatures   | AAC    | R1     | P1       |
| `forest-bed`        | `audio/forest-bed.m4a`        | 02 / forest                    | Dense but quiet forest air and distant life                  | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P0       |
| `forest-foliage`    | `audio/forest-foliage.m4a`    | 02 / canopy and floor          | Soft leaf and vegetation movement, no rhythmic repetition    | 30–60 s  | Yes           | Environment | AAC    | R1     | P1       |
| `sky-wind`          | `audio/sky-wind.m4a`          | 03 / flight                    | High open-air currents with gentle gust variation            | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P0       |
| `sky-wingbeats`     | `audio/sky-wingbeats.m4a`     | 03 / confirmed flight beat     | Brief weighty wing movement without abrupt peak              | 1–3 s    | No            | Creatures   | AAC    | R1     | P1       |
| `river-flow`        | `audio/river-flow.m4a`        | 04 / river surface             | Broad flowing water with subtle shore texture                | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P0       |
| `river-deep`        | `audio/river-deep.m4a`        | 04 / deeper river phase        | Filtered, quieter water pressure and muffled flow            | 30–60 s  | Yes           | Environment | AAC    | R1     | P1       |
| `river-crocodilian` | `audio/river-crocodilian.m4a` | 04 / confirmed animal beat     | Low breath or water displacement, not a stock monster roar   | 2–5 s    | No            | Creatures   | AAC    | R1     | P1       |
| `ocean-bed`         | `audio/ocean-bed.m4a`         | 05 / open water                | Submerged water movement with spacious low detail            | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P0       |
| `ocean-resonance`   | `audio/ocean-resonance.m4a`   | 05 / depth                     | Gentle deep resonance, restrained low frequencies            | 30–60 s  | Yes           | Environment | AAC    | R1     | P1       |
| `king-volcanic`     | `audio/king-volcanic.m4a`     | 06 / volcanic valley           | Wind and distant volcanic air without constant thunder       | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P0       |
| `king-rumble`       | `audio/king-rumble.m4a`       | 06 / volcanic encounter        | Low geological motion with controlled bass                   | 30–60 s  | Yes           | Environment | AAC    | R1     | P1       |
| `king-breath`       | `audio/king-breath.m4a`       | 06 / confirmed close encounter | Heavy animal breathing, textured and believable              | 2–6 s    | No            | Creatures   | AAC    | R1     | P1       |
| `king-roar`         | `audio/king-roar.m4a`         | 06 / confirmed climax          | Short cinematic vocal event, controlled loudness             | 2–5 s    | No            | Creatures   | AAC    | R1     | P1       |
| `archive-room`      | `audio/archive-room.m4a`      | Archive / collection           | Very sparse museum air; quieter than expedition              | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P1       |
| `species-room`      | `audio/species-room.m4a`      | Species Details / exhibit      | Restrained exhibit room tone, leaves voice and reading space | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P1       |
| `about-air`         | `audio/about-air.m4a`         | About / editorial              | Minimal atmospheric air with no dramatic swell               | 45–90 s  | Yes           | Ambience    | AAC    | R1     | P1       |

## Actual Stage 10.2 delivery

All 18 required rows above are installed as local AAC-LC M4A at 48 kHz. The 14 loop rows have a four-second wrap crossfade; the four event rows are single-play cues. The downloadable originals remain outside the runtime bundle. Technical and browser checks are recorded in `STAGE-10.2-REPORT.md`.

| Cue                 | Actual file                          | State                                    | Decoded duration |
| ------------------- | ------------------------------------ | ---------------------------------------- | ---------------- |
| `dawn-wind`         | `public/audio/dawn-wind.m4a`         | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `dawn-herd`         | `public/audio/dawn-herd.m4a`         | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `forest-bed`        | `public/audio/forest-bed.m4a`        | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `forest-foliage`    | `public/audio/forest-foliage.m4a`    | Installed; CC0 source checked 2026-12-11 | 36.0 s           |
| `sky-wind`          | `public/audio/sky-wind.m4a`          | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `sky-wingbeats`     | `public/audio/sky-wingbeats.m4a`     | Installed; CC0 source checked 2026-12-11 | 2.8 s            |
| `river-flow`        | `public/audio/river-flow.m4a`        | Installed; CC0 source checked 2026-12-11 | 45.0 s           |
| `river-deep`        | `public/audio/river-deep.m4a`        | Installed; CC0 source checked 2026-12-11 | 42.0 s           |
| `river-crocodilian` | `public/audio/river-crocodilian.m4a` | Installed; CC0 source checked 2026-12-11 | 4.4 s            |
| `ocean-bed`         | `public/audio/ocean-bed.m4a`         | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `ocean-resonance`   | `public/audio/ocean-resonance.m4a`   | Installed; CC0 source checked 2026-12-11 | 42.0 s           |
| `king-volcanic`     | `public/audio/king-volcanic.m4a`     | Installed; CC0 source checked 2026-12-11 | 51.0 s           |
| `king-rumble`       | `public/audio/king-rumble.m4a`       | Installed; CC0 source checked 2026-12-11 | 54.0 s           |
| `king-breath`       | `public/audio/king-breath.m4a`       | Installed; CC0 source checked 2026-12-11 | 3.4 s            |
| `king-roar`         | `public/audio/king-roar.m4a`         | Installed; CC0 source checked 2026-12-11 | 4.6 s            |
| `archive-room`      | `public/audio/archive-room.m4a`      | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `species-room`      | `public/audio/species-room.m4a`      | Installed; CC0 source checked 2026-12-11 | 60.0 s           |
| `about-air`         | `public/audio/about-air.m4a`         | Installed; CC0 source checked 2026-12-11 | 60.0 s           |

## Optional after core mix — 5 files

| ID | Proposed file | Chapter / scene | Purpose and character | Duration | Seamless loop | Channel | Format | Rights | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dawn-call` | `audio/dawn-call.m4a` | 01 / confirmed animal event | Distant single call with long natural tail | 2–5 s | No | Creatures | AAC | R1 | P2 |
| `forest-creature` | `audio/forest-creature.m4a` | 02 / confirmed encounter | Subtle small-animal movement or call | 1–4 s | No | Creatures | AAC | R1 | P2 |
| `sky-call` | `audio/sky-call.m4a` | 03 / confirmed flight event | Short airy animal call, separate from wingbeats | 2–5 s | No | Creatures | AAC | R1 | P2 |
| `ocean-mosasaur` | `audio/ocean-mosasaur.m4a` | 05 / confirmed animal event | Submerged body movement or breath-like accent | 2–5 s | No | Creatures | AAC | R1 | P2 |
| `ui-confirm` | `audio/ui-confirm.m4a` | Shared / selected UI action | Quiet tactile acknowledgement, never every hover | 0.1–0.4 s | No | Interface SFX | AAC | R1 | P2 |

`P0` blocks a basic audible environment, `P1` completes the planned chapter and museum mix, and `P2` is optional. No music file is requested in Stage 10.1. The future music bus is structurally available but remains silent.

## Stage 10.3 runtime mix

The 18 production files and CC0 provenance are unchanged. Runtime gain is applied after decoding and before the existing channel/master gains; no audio file was re-encoded. Values below are dB adjustments relative to the Stage 10.2 files. Channel gains are Ambience 1.0, Environment 0.75, Creatures 0.45, Interface 0.5 and reserved Music 0. The persisted master defaults to 0.7.

| Cue                 | Runtime gain |
| ------------------- | -----------: |
| `dawn-wind`         |        +9 dB |
| `dawn-herd`         |        +4 dB |
| `forest-bed`        |       +15 dB |
| `forest-foliage`    |       +16 dB |
| `sky-wind`          |       +12 dB |
| `sky-wingbeats`     |       +12 dB |
| `river-flow`        |       +18 dB |
| `river-deep`        |       +23 dB |
| `river-crocodilian` |        -3 dB |
| `ocean-bed`         |        +9 dB |
| `ocean-resonance`   |        +5 dB |
| `king-volcanic`     |       +10 dB |
| `king-rumble`       |        +6 dB |
| `king-breath`       |        +0 dB |
| `king-roar`         |        +0 dB |
| `archive-room`      |       +12 dB |
| `species-room`      |       +12 dB |
| `about-air`         |       +12 dB |

The river switches from `river-flow` to `river-deep` during the existing split-level descent with hysteresis and the existing 1.3-second crossfade. The five optional P2 cues remain absent.
