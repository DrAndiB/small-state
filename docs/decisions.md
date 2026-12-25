# Decisions

Newest first. "Player" is the person this game is made for; they decide after each phase.

## Phases

1. Is it fun? (done, rules still being tuned from logged rounds) 2. Look (done, paper theatre) 3. Full game (built in 0.3.0; waiting for feedback) 4. Release

## 25 December 2026, phase 3: the full game (version 0.3.0)

The player approved the look: roads and dangers can always be told, and the text is neither too small nor too busy. They had not noticed the curtain.

**Because of that feedback**

| Change | Why |
|---|---|
| A sign on the curtain names the year and the standing of the country, the first curtain of a round opens after three knocks as in an old theatre, and it can be heard | a change of year should be noticed |

**Decided while building**

| Decision | Why |
|---|---|
| Three of eight rulers are drawn; a dead ruler is followed by somebody who was not in the round | rounds differ more than any setting could make them |
| Halvard always announces his invasion a year ahead, also on hard | he is punctual; it is the one thing a player on hard can rely on |
| Isaura's fall is announced by a rumour in most cases, and can be caused by selling a secret about her | a guarantee that vanishes without a sign would be a loss nobody could foresee |
| Anselm: the second action of a year counts double | his habit of agreeing with whoever spoke last becomes something to plan with |
| Sibylle guarantees you even when she is hungry, and never invades while she does | the brief says that she never breaks a treaty |
| Each charter gives one action, not a passive bonus | a choice that is only a number is forgotten |
| Neutrality needs trust 55, ends every guarantee and ends when you are caught lying | without a price it was the answer to everything |
| A doctorate counts 12 points at the congress | the university would otherwise come too late to matter |
| At the congress the deciding vote comes last | the order has no effect on the result, only on the player |
| The historian mentions one deed instead of three | three read like a list |
| Advice instead of a tutorial, one piece at a time | the first round is a real round, and advice can be switched off |
| The custom mode offers no win of its own kind and no names for its settings | it is a tool, not a fifth difficulty |
| Anselm rules Wavern | Tarn is a French river |
| Texts are changed in the game itself, stored by their path in the JSON, and exported | the player wants to put their own voice into them |

**Music and sound**

| Decision | Why |
|---|---|
| Original scores for a small court orchestra around 1760, played by Muse Sounds; the harpsichord is a recorded instrument | the people of this game take themselves seriously, and so does their orchestra |
| A piece plays once, then half a minute of quiet | a round lasts 25 minutes, and music that never stops is not heard any more |
| Danger has a piece of its own, at most once in four minutes | it should mean something |
| Effects are recordings, cut from the public domain | the look is paper and wood, so the sound should be too |
| The game doesn't ask Android for the sound output | music from another app keeps playing |

**What the simulation says** (1,000 rounds per player and difficulty, `docs/simulation.md`)

| | Easy | Normal | Hard |
|---|---|---|---|
| Skilled player wins | 100% | 81% (0.2.2: 83%) | 41% (46%) |
| Cautious player wins | 63% (69%) | 12% (16%) | 10% (13%) |

- The target for a very good player on normal is three wins in four. 81% is close, and people make mistakes the computer doesn't. Not changed.
- The four charters win between 82% and 85% of the normal rounds that come that far, so none is the right answer. The computer player rarely uses neutrality.
- Ottoline (73%) and Halvard (76%) are the hardest neighbours on normal, Florian (87%) and Casimir (86%) the easiest.
- The complaint about gold that can't be spent is answered in part: the median at the end of a won normal round is 30.

**Smooth on a weak phone:** tilting the stage recalculated every piece at first (20 frames a second on a processor slowed down six times). Now only five layers move (44).

**Not in yet, or cut**

- Rulers nod or start at what you do; mourning and looking away are not built.
- German texts come later, as agreed.

## 24 December 2026, phase 2: the paper theatre

The player chose the paper theatre from three looks (`docs/look`), after it was laid out again like the map: the first draft showed only one road.

| Decision | Why |
|---|---|
| The stage is put together from 102 paper pieces, cut and lit in Blender (`art/theatre`), 1.3 MB in all | every state of a round can be shown without rendering it, and the app stays small |
| `src/ui/scene.ts` turns a round into a list of pieces and draws nothing | tests can compare the stage with the rules: closed roads, armies, wars, guarantees, plots |
| A country keeps the colour of its ruler, wherever they sit | the seats are drawn by lot, and a successor can take over in the middle of a round |
| Mountains turn red at the tension where a war can break out (`WAR.threshold`) | the colour then says something the player can use |
| Rulers lean in with their appetite, but only as far as the difficulty shows it | on hard the figures would otherwise give away a hidden number; a test guards this |
| The curtain falls between years and the scene changes behind it, in one second | changes are noticed; the choices below can be used at once |
| Envoys speak beside the portrait of their ruler, targets show the face of the court | names alone were hard to keep apart |
| Rules and numbers are unchanged | what the player reports now is about the look, and old logs stay comparable |

Not in yet: layers that shift when the phone is tilted, and rulers who react (mourning, looking away).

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

**Changed after the second round log** (version 0.2.2)

The log held a first win on normal, over 12 years, and a close one: without the gift in the last year it would have been a protectorate.

| Found | Change |
|---|---|
| Ottoline's gift is her warning. It came seven years running, in most of them while she was too weak to invade, so it warned of nothing. | It comes only while she has the strength to march. In the logged round that leaves two years, the two in which all her lamps were lit. |
| One court asked for passage against the same enemy four years in a row | No court asks for the same thing two years running. A stalled demand still returns. |
| An action was spent on asking for a guarantee that was certain to be refused. The limit (appetite 55) stood only in small print and matched no lamp. | A court refuses once it wants you, which is the first lamp (60), has two grievances or does not trust you enough. It then can't be asked, and the list says why. |
| 268 gold were left at the end. Two actions a year can't spend it. | Not changed: phase 3 gives gold something to do in the valley. |

**Known weak points**

- "Wants you" decides most rounds. The third lamp decides few.
- The fortress hardly raises the chance of winning, and the toll house is still rarely built (5% of normal rounds in 0.3.0).
- Playing as a pure liar never works on normal.
- The skilled computer player leaves about one action in six unused, also in 0.3.0.
- Computer players say nothing about how hard a round feels to a person. The difficulty is a guess until rounds are logged.
