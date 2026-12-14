# Audio architecture

`AudioEngine` is a deliberately dormant Web Audio boundary. It creates/resumes `AudioContext` only from an explicit user action and only when sound is enabled. The current settings panel does not advertise sound playback because no audio files are included. Preferences already model mute and volume for later use.

Each scene config reserves music, ambience, one-shots and an editorial cue copied from the manifest. A later audio adapter will load licensed stems per active/next scene, crossfade gain nodes between chapters, schedule synchronized cues against the scene timeline, suspend/release distant buffers, and respect mute, volume and reduced data/performance modes. Extinct animal calls must be presented as designed interpretation, not historical recordings. No remote tracks or autoplay are used.

Stage 3 names typed future cue points in `src/scenes/forest/config.ts`: forest ambience, foliage wind, water drops, flowing stream, insect wings, distant animal ambience and canopy transition. They do not trigger playback or expose inactive audio controls.
