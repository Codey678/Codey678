---
name: islesim-episode
description: Produce a speculative-evolution "what happens when 2 animals are left on an island" video in the IsleSim flat-vector style — 6-beat script, animated HUD, morphing creature, real-fossil reveal — rendered to a finished MP4.
---

# IsleSim episode

Makes a faceless-channel **speculative evolution** video: two animals are stranded on an
island, natural selection reshapes them over millions of years, and the payoff is a **real
fossil species** that actually evolved that way. Flat low-poly 2D vector, pastel skies,
game-style HUD. Renders to 1920×1080 / 30fps MP4.

Everything is drawn in HTML/CSS/SVG and filmed with Playwright — no stock footage, no
image generator, no external assets.

## The 6-beat formula

Never deviate from this order; the retention curve depends on it.

| # | Beat | Screen time | What happens |
|---|------|------------|--------------|
| 1 | **The Stranding** | ~12s | Two named animals arrive. Give them contrasting names/coats so viewers bond. HUD boots: `YEAR 0`, `POP 2`, `PREDATORS 0`. |
| 2 | **Paradise Boom** | ~16s | No predators → population explodes. Counters tick. Territory zones appear. |
| 3 | **The Crunch** | ~14s | Island eaten bare. Terrain browns, food bar crashes, population collapses. Size becomes a liability. |
| 4 | **Mutations** | ~20s | The creature visibly morphs. Four callouts fire one at a time. `WEIRD-O-METER` climbs to 100%. |
| 5 | **The Reveal** | ~12s | "This animal was real." Name the real fossil species + a source card + cited facts. |
| 6 | **Humans + CTA** | ~6s | People arrive, population → 0, extinction date, then "which two animals next?" |

## Setup (first run only)

Needs Python 3, ffmpeg on PATH, and Playwright: `pip install playwright`. The renderer uses
installed Chrome or Edge; if neither exists run `python -m playwright install chromium`.
On Mac/Linux use `python3` if `python` is missing.

For each episode, copy this skill's `kit/` folder into the current project and edit and
render that copy. Never edit the original kit inside the skill folder.

## Making an episode

1. **Pick the payoff first, not the animal.** The episode only works if a real species
   did this. Start from the fossil record — island dwarfism/gigantism (Foster's Rule) —
   then work backwards to the mainland ancestor. Proven payoffs: *Myotragus balearicus*
   (goats → forward eyes + rodent incisors), *Hippopotamus minor* (Cyprus dwarf hippo),
   *Palaeoloxodon falconeri* (1m-tall elephant), *Leithia melitensis* (giant dormouse),
   flightless rails, *Homo floresiensis*.
2. **Verify the science and keep the citation.** Search for the peer-reviewed source and
   put the real DOI/journal on screen in beat 5 and in the description. This is what gets
   these videos through originality review and into Science & Technology RPMs. Never
   invent a species, a date, or a paper.
3. **Edit `kit/scenes.js`** — the `EP = {...}` block at the top holds every episode-specific
   string and number: species name, founder names and coats, zone names, the three beat
   captions, population curve, weight/height curves, the four mutation callouts, the real
   species name, map labels, cited facts, citation line, extinction line and CTA.
   Nothing below `EP` needs touching for a normal episode.
4. **Tune the creature.** `goatAt(k, coat)` in `kit/art.js` morphs from mainland form
   (`k=0`) to island form (`k=1`). For a non-goat, edit the `lerp()` pairs inside it:
   `legLen` `bodyLen` `bodyH` `neck` `headW` `headH` `muzzle` `eyeFront` `eyeR` `horn`
   `incisor`. Set `horn:lerp(0,0,k)` for hornless species; raise `neck` for deer;
   drop `bodyH` and raise `legLen` for birds. Island gigantism = run the lerps the other way.
5. **Render:** `python kit/build.py IsleSim_Ep02_Name` → `kit/build/<name>.mp4`.
   ~4 min for 90s. Check a few frames of the *output* file before delivering.

## Rules that keep it on-style

- **Check frames before a full render.** Draw the busiest moments at full size and look
  at them — HUD chips and headlines collide easily. One full render per request.
- Headlines never share vertical space with the top HUD chips. If a headline is needed up
  top, move the chips to the bottom row (beat 4 does this).
- Every number on screen is either in the HUD or in a callout — never loose on the island.
- Heavy black stroke + hard drop shadow on all type. No thin text anywhere.
- Hard cuts between beats, no crossfades. The genre is snappy.
- Keep the camera barely moving — a slow 1.15→1.06 push is enough. At low zoom check the
  island still fills frame or you get black edges.

## Length

90s proves the pipeline. For a real upload target **8–12 minutes**: keep the same six
beats and expand beats 2–4 with more sub-stages (more mutations, more population
crashes, more year jumps), which is where mid-roll ad breaks go. Scene durations live in
`SCENES.push({id, dur, ...})`.

## Audio

The render is silent and cut to the script's pace. Write the narration first, time it at
~145 words/min, set each scene's `dur` to match its lines, then lay the VO over the
finished MP4 with:

```
ffmpeg -i video.mp4 -i vo.mp3 -map 0:v -map 1:a -c:v copy -shortest out.mp4
```

Re-encoding the video to add sound is never necessary.

## Packaging the upload

- **Title:** `What Happens When 2 [Animals] Are Left on an Island for [X] Years?`
- **Thumbnail:** normal animal left, mutated form right, sunny island behind, bold
  yellow/white `LEFT ALONE FOR [X] YEARS`.
- **Description:** one-paragraph hook, then the real species name, then the citation.
- **Category:** Science & Technology.

## Kit layout

```
kit/
  index.html      page the renderer films
  scenes.js       EP config block + the six scenes   <- edit this
  art.js          island generator, trees, parametric creature
  style.css       HUD, type, meters, fact cards
  shoot.py        Playwright frame grabber (also: python3 shoot.py probe '[[4,13.0]]')
  build.py        render + encode + concat (Windows, Mac, Linux)
  fonts/web/      Baloo 2 + Fredoka (bundled, no network needed)
```
