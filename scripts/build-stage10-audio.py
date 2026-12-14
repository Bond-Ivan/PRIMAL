#!/usr/bin/env python3
"""Build Stage 10.2 AAC assets from the 14 user-supplied Freesound originals."""
from pathlib import Path
import subprocess
import sys

SOURCE = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
FILES = {
    "wind": "688899__partiels__partiels_wind_mountain_drome.wav",
    "herd": "819668__ikbenraar__elephant-sound.wav",
    "forest": "523387__anya_media__forest-atmos.wav",
    "foliage": "530908__nox_sound__ambiance_wind_forest_trees_loop_01.wav",
    "sky": "423314__haniebal__wind-ambience.wav",
    "wings": "596541__tothrec2__large-wings-flapping-foley.wav",
    "river": "517419__antonio_lai__river.wav",
    "croc": "527844__djones__alligator-growls-02.wav",
    "ocean": "482167__tim_verberne__underwater-ambience.wav",
    "resonance": "504641__fission9__underwater-ambience.wav",
    "volcano": "385098__morganpurkis__volcano.wav",
    "rumble": "735011__vladislavzh__trembling-low-frequency-rumble.wav",
    "rex": "529462__caveboytup__t-rex-calls.mp3",
    "room": "860933__artemditkovsky__room-tone-small-apartment.wav",
}
for key, name in FILES.items():
    if not (SOURCE / name).is_file():
        raise SystemExit(f"Missing {key}: {SOURCE / name}")


def run(name, inputs, graph, bitrate="112k"):
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]
    for key in inputs:
        cmd += ["-i", str(SOURCE / FILES[key])]
    cmd += ["-filter_complex", graph, "-map", "[out]", "-c:a", "aac", "-profile:a", "aac_low", "-ar", "48000", "-b:a", bitrate, "-movflags", "+faststart", str(OUT / (name + ".m4a"))]
    subprocess.run(cmd, check=True)
    print(name, flush=True)


def loop(name, source, start, end, tone, volume, bitrate="112k"):
    # The final four seconds crossfade to the original first four seconds.
    # The decoded end therefore joins the decoded start without a fade to silence.
    d = end - start
    graph = (f"[0:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS,"
             f"aresample=48000,aformat=channel_layouts=stereo,{tone},volume={volume},"
             f"asplit=2[a][b];"
             f"[a]atrim=start=4,asetpts=PTS-STARTPTS[x];"
             f"[b]atrim=end=4,asetpts=PTS-STARTPTS[y];"
             f"[x][y]acrossfade=d=4:c1=tri:c2=tri[out]")
    assert 34 <= d <= 94
    run(name, [source], graph, bitrate)


loop("dawn-wind", "wind", 2, 66, "highpass=f=65,lowpass=f=6500", 0.37)
run("dawn-herd", ["wind", "herd"],
    "[0:a]atrim=start=3:end=67,asetpts=PTS-STARTPTS,aresample=48000,highpass=f=70,lowpass=f=1000,volume=0.09[w];"
    "[1:a]asetrate=40800,aresample=48000,lowpass=f=600,volume=0.13,adelay=12000:all=1[c1];"
    "[1:a]asetrate=44640,aresample=48000,lowpass=f=760,volume=0.09,adelay=39000:all=1[c2];"
    "[w][c1][c2]amix=inputs=3:duration=first:normalize=0,asplit=2[a][b];"
    "[a]atrim=start=4,asetpts=PTS-STARTPTS[x];[b]atrim=end=4,asetpts=PTS-STARTPTS[y];"
    "[x][y]acrossfade=d=4:c1=tri:c2=tri[out]", "96k")
loop("forest-bed", "forest", 0, 64, "highpass=f=75,lowpass=f=7500", 5.4)
loop("forest-foliage", "foliage", 0, 40, "highpass=f=120,lowpass=f=8500", 0.24, "96k")
loop("sky-wind", "sky", 22, 86, "highpass=f=100,lowpass=f=7000", 1.0)
loop("river-flow", "river", 0, 49, "highpass=f=60,lowpass=f=8000", 0.30)
loop("river-deep", "river", 1, 47, "highpass=f=50,lowpass=f=1250", 0.24, "96k")
loop("ocean-bed", "ocean", 13, 77, "highpass=f=40,lowpass=f=3400", 0.14)
loop("ocean-resonance", "resonance", 0, 46, "highpass=f=38,lowpass=f=1250", 0.19, "96k")
loop("king-volcanic", "volcano", 0, 55, "highpass=f=50,lowpass=f=5000", 0.12)
loop("king-rumble", "rumble", 12, 70, "highpass=f=32,lowpass=f=900", 0.022, "96k")
loop("archive-room", "room", 4, 68, "highpass=f=100,lowpass=f=3400", 0.55, "96k")
loop("species-room", "room", 24, 88, "highpass=f=135,lowpass=f=2700", 0.48, "96k")
loop("about-air", "room", 43, 107, "highpass=f=160,lowpass=f=1900", 0.45, "96k")


def event(name, source, start, duration, tone, volume, fade_in, fade_out):
    graph = (f"[0:a]atrim=start={start}:duration={duration},asetpts=PTS-STARTPTS,"
             f"aresample=48000,{tone},volume={volume},"
             f"afade=t=in:st=0:d={fade_in},"
             f"afade=t=out:st={duration - fade_out}:d={fade_out}[out]")
    run(name, [source], graph, "112k")


event("sky-wingbeats", "wings", 0.2, 2.8, "highpass=f=90,lowpass=f=4700", 0.34, 0.08, 0.25)
event("river-crocodilian", "croc", 4.8, 4.4, "highpass=f=70,lowpass=f=1750", 0.34, 0.12, 0.55)
event("king-breath", "rex", 0.0, 3.4, "highpass=f=70,lowpass=f=1550", 0.26, 0.12, 0.55)
event("king-roar", "rex", 27.4, 4.6, "highpass=f=45,lowpass=f=2800", 0.34, 0.12, 0.7)
