# Khemia v19

A Stygian Onslaught optimizer for Genshin Impact, by Moqxi.

Load your account from Genshin Optimizer or Inventory Kamera. One file with everything works, and so do separate files for characters, weapons and artifacts. Khemia plans three teams for any season from 5.7 to 7.4, with the gear, the team DPS and the upgrades for each boss. The upgrades are the fewest that beat the timer, or enough for 10 to 20 seconds to spare. You choose whether they use no pulls, only the banners running now, or everything. Full whale aims for the 180-second Dire skin.

No file? Bring in your Enka or Akasha profile with your UID, or enter your characters, weapons and artifacts by hand, on a phone too. Those two sites don't answer other websites, so Khemia opens your page there and you paste it back. `relay/worker.js` is an optional helper that makes it one tap.

The site is in English, Spanish, Portuguese, French, German, Russian, Japanese, Korean and Chinese. Character, weapon, artifact, boss and domain names are the game's own. Some of the newest buff and hit names in the Builder are still in English. Each language is one file in `lang/`, so corrections are easy to send.

Aether and Lumine are told apart: their pictures, their Charged Attacks and their pace. Files from Genshin Optimizer, Enka and Akasha say which one you play, and otherwise Khemia asks once.

By default Khemia only suggests teams that people have logged clears with, in the weapons they use. Fight times are checked against about 8,900 logged clears, boss by boss, for the character on the field and for each teammate. Past seasons use only what was out at the time. You can add your own clears, and Khemia plans around them.

Each boss lists what it needs and what helps, from its in-game notes on Lunaris, checked against those same clears. You see who in the team brings each one, and a team that can't do what the boss needs is not suggested. Every team also comes with its rotation: who goes first, what they press, how long they stay, and how the damage adds up to the team DPS.

The Planner turns those upgrades, and any goals of your own, into a day-by-day resin plan. It knows which talent and weapon domain is open on which day, that all of them open on Sundays and in the first week of each banner, that a weekly boss counts once a week, and what the Battle Pass adds.

Your files stay in your browser and are never uploaded. When you open a team's rotations, Khemia asks KQM's database for those character names and nothing else.

## Credits

- Damage formulas: [Genshin Optimizer](https://github.com/frzyc/genshin-optimizer), MIT License, copyright frzyc. See `LICENSE.txt`.
- Rotations and hit counts: [KQM Sim Database](https://db.kqm.gg/) and [Akelarre Library](https://akelarre-library.akelarretc.workers.dev/en/)
- Rotation lengths and time on the field: 201 team rotations from [genshin-rotation.com](https://genshin-rotation.com/), by @saurusness and @thisRaptori. The order of actions comes from the top-voted ones there
- Xiao 7.4 calculations: [LunnoaTC](https://x.com/LunnoaTC)
- Boss data: [Lunaris](https://lunaris.moe/leyline) and [stygian.moe](https://www.stygian.moe/)
- Teams, weapons and clear times people log: verified clears on [stygian.moe](https://www.stygian.moe/clears) and teams shared on KQM, counted on Dec 30, 2026
- Pictures load from Lunaris and [Enka.Network](https://enka.network/). None are stored here.
- Profiles by UID: [Enka.Network](https://enka.network/) and [Akasha System](https://akasha.cv/)
- Names in other languages: Genshin Optimizer's game data and [genshin-db](https://github.com/theBowja/genshin-db), which also has the materials, drops and domain days

Fan-made and free. Not affiliated with HoYoverse; game art and names belong to them.
