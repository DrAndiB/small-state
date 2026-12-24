# Decisions

Newest first. "Player" is the person this game is made for; they decide after each phase.

## Phases

1. Is it fun? (done, rules still being tuned from logged rounds) 2. Look (three mockups in `docs/look`; the player likes the paper theatre but feared it would be hard to read, so it was laid out again like the map; waiting for the choice) 3. Full game 4. Release

## 24 December 2026, phase 1

**Agreed with the player**

- Accepting a demand can be a promise that can be broken later. At most three are open, always listed.
- One picture instead of separate map and valley screens.
- Only "independent" is a win. Protectorate is counted separately.
- A very good player should still lose about one normal round in four.
- The five rule changes below.
- The phone version is an APK from GitHub Releases. No web page.
- Good visuals matter. They get their own phase before the full game is built.
- Music can be composed with the MuseScore workflow on the PC (phase 3).

**Rule changes to the first brief**

| Change | Why |
|---|---|
| Guarantees expire, and only count from a court that is at peace, strong and not hungry itself | two permanent guarantees would have switched off every invasion |
| Borders have tension; letters and secrets raise it | the brief did not say why empires go to war |
| Empires act before the player moves, never between the move and the invasion check | a war could otherwise end and the player lose without a chance to react |
| With a warning, the empire announces when all three lamps light up and comes a year later if they still are | "a year's warning" contradicted "invades when all three are lit" |
| Stalling costs appetite, and the demand returns larger | it was always the best answer |

**Changed while building, because of the simulation**

| Change | Why |
|---|---|
| Hidden agendas drawn per round | the rulers' characters are fixed, so after one round nothing would be hidden |
| Gifts lose value when repeated | "always send a gift" won 99% of normal rounds |
| Giving in to one court whets the others' appetite | accepting everything was nearly free |
| Pressure rises over the round, scaled to its length | without it the end was easier than the middle, and length was a hidden difficulty setting |
| The first lamp flickers from 46 | on hard, the lamps alone said too little to play well |
| Calmer start, steeper end | too many rounds were lost in the first three years |
| Toll house gives 13 gold instead of 8 | nobody built it |
| Casimir no longer loses appetite while in moderate debt, he only stops at 50 | his presence made rounds much easier |

**Names**

- Baldric becomes Halvard: English readers think of Baldrick from Blackadder.
- Tarn is a French river and department; Anselm's land needs a new name in phase 3.

**Technology**

- TypeScript, Vite, Capacitor as proposed. Preact for the panels, SVG for the map, no game engine.
- A save is the state plus every choice with its thinking time. The same record is the round log.
- The app has no network permission.
- One permanent signing key from the first build on, so updates keep the player's rounds.
- The text edit mode moves to phase 3, when all texts exist. Until then the JSON files can be edited directly.

**Changed after the first rounds on the phone** (version 0.1.2)

The player lost twice and then narrowly won, all on easy. They wanted another round, understood the second loss but not the first, and did not know why one road stayed closed almost from the start.

| Change | Why |
|---|---|
| A closed road shows a barrier. Its empire's page says who asked for it, what it costs a year and that a gift or a trade offer opens it again. Envoys name the yearly cost before you agree. | roads close only when the player accepts an envoy's demand, and the game never said so, nor how to undo it |
| After an annexation the game shows what lit each lamp, which came last, and what made the empire hungry | the first loss was not understood |
| The congress shows each ruler's sum. On easy and normal, a seal on the map marks who would sign today. | the rule for signing was hidden until the end |
| Growth of appetite on easy × 0.6 instead of × 0.7 | one win in three, narrowly, where two in three is the target. Three rounds are little evidence; exported rounds will settle it. |

**Changed after the player's first round log** (version 0.1.4)

The log held two rounds on easy: annexed in year 4 of 8, and a protectorate after 12 years. Both were replayed, and after every choice the skilled computer player finished the round many times to see what the choice had cost.

| Found | Change |
|---|---|
| In both rounds the most expensive moment before the end was being caught paying rebels (chance of independence 99% to 48%, and 83% to 23%). A grievance stayed for the rest of the round. | A court forgives one grievance after two years without a new one. The same two moments now cost 99% to 82%, and 98% to 59%. |
| In the first round the player built an opera house while an army stood on the border. A gift was affordable. The only warning in words was a joke in the news. | A bar above the choices names the empire and says that it invades this year |
| One road was closed from year 3 to year 12 | already explained since 0.1.2 |
| Four blackmails and three times rebels in one round led to no signature, as with the computer players that live by intrigue | also helped by forgiving; watch it |

**Known weak points**

- "Wants you" decides most rounds. The third lamp decides few.
- The fortress hardly raises the chance of winning, and the toll house is still rarely built.
- Playing as a pure liar never works on normal.
- The skilled computer player leaves about one action in six unused.
- Computer players say nothing about how hard a round feels to a person. The difficulty is a guess until rounds are logged.
