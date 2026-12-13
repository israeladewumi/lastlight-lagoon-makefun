# LASTLIGHT LAGOON: 60 fish kinds, 12 legends, 240 medals, 1 rule

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/israeladewumi/lastlight-lagoon-makefun/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/israeladewumi/lastlight-lagoon-makefun/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entered in the make.fun bounty "Make the best fishing game" (best-fishing-game-20261213-1200).

## The one rule

RELEASE IT AND IT COMES BACK BIGGER: EVERY FISH YOU LET GO GROWS +40% AND REMEMBERS YOUR BAIT.

Keeping a fish pays coins now. Releasing it is an investment: that individual fish grows +40% in size and value, takes a name like Old Ember or Captain Bell, and remembers the bait you used. It bites that same bait 80% faster next time and 45% slower on anything else, and landing a returner pays a bonus of 3,000c per release on top of its grown value. Release the same fish three times and it is 2.74x the fish you first caught.

## What is in the lagoon

- 60 fish kinds: 12 species families (Ember Koi, Glass Eel, Lantern Perch, Reed Pike, Moon Carp, Bell Catfish, Mangrove Snapper, Pearl Trout, Coral Goby, Jade Darter, Indigo Ling, Obsidian Tench) in 5 grades each, Fry, Common, Gilded, Elder and Ancient, every one drawn with its own silhouette, pattern and colours. Deep casts reach the Elder and Ancient grades; Fry stay in the shallows.
- 12 named legends, two per spot, each catchable only at its spot at its favoured time, shown as silhouettes in the almanac until landed. The Bellmother waits at The Deep Bell at dusk, and The Night Bellringer answers her at night.
- 6 spots (Reed Shallows, Lantern Jetty, Sunken Chapel, Mangrove Mouth, Moonpool, The Deep Bell) with real depths from 2 m to 16 m, and 4 times of day (Dawn, Noon, Dusk, Night). Spot and time change which species are awake and how fast they bite, and the panel on screen shows the numbers.
- 8 rods, 10 baits and 6 lures in the shop. Rods change cast distance and tension limit, baits pull specific species, lures widen the hook window.
- A readable catch: fish shadows circle your bobber and their size and speed hint at the species, the bite dips the bobber with a ring and a hook window bar, and a fast hook is PERFECT and worth x1.5.
- A reel fight with line tension, fish stamina, distance in metres, and four temperaments (calm, runner, diver, thrashing) that surge differently. Hold to reel, release to give line, red tension snaps the line.
- Catch cards with full value math, for example 18.40 kg x 9,000c = 165,600c with a PERFECT hook x1.5 making 248,400c.
- 240 medals across 20 categories with 12 tiers each (catches, releases, returners, perfect-hook streaks, distinct legends, families, night and dawn fish, deep casts and more), an almanac matrix of all 60 kinds plus the 12 legends with caught counts and best sizes, and a day ledger that itemises what the day was worth, including your released returners still growing offshore.
- 3 modes: Day Trip against the clock, Legend Hunt for the named fish of the spot, and Zen with no clock at all.
- Score is coins plus medal points, with the math shown on screen. Synthesised WebAudio splashes, bites and coin chimes, mutable with M. No libraries, no network, no external assets.

## How to play

Open game/index.html in a browser. You start on the Lantern Jetty at dusk, ready to cast.

- Hold SPACE or the mouse button to charge cast power, release to throw. Aim with the mouse. Deeper casts reach bigger fish, and wind pushes the bobber.
- Watch the shadows. When the bobber dips, the ring flashes and the hook bar drains, press SPACE or click. Fast is PERFECT (x1.5), slower is GOOD (x1.15).
- In the fight, hold to reel and release to give line. Watch the tension meter and the fish: when it surges, give line or the line snaps.
- On the catch card, K keeps and sells, R releases to grow +40% and remember your bait.
- Keys 1 to 6 change spot, T advances time of day, B cycles owned baits, L cycles owned lures, R cycles owned rods while aiming.
- G opens the lagoon map of all 6 spots and 12 legends, S opens the almanac and shop, D opens the day ledger, ENTER on the ledger starts the next day, N cycles the 3 modes, M mutes, ESC returns to fishing.

## Running it

The game is plain HTML, CSS and JavaScript modules in game/. Serve that folder with any static file server, or open game/index.html directly. Append ?stage=1, ?stage=2, ?stage=3 or ?stage=4 to see the staged screenshot scenes listed in shots.json. Running node main.ts copies game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (or /output) and writes dossier.json for the bounty.
