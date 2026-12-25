# Design

State: phase 3, version 0.3.0. Numbers live in `config/balance.ts`; the ones here are the current values.

## The idea

You rule a tiny country between three empires and can't win a war against any of them. You survive by keeping them too busy, too friendly or too worried about each other. Invented 18th-century Europe, dry humour, 15 to 30 minutes per round, no ads, accounts, purchases or network.

## The core rule

At the end of a year, an empire invades if all three of its lamps are lit.

| Lamp | Lit when |
|---|---|
| Wants you | appetite 60 or more. It flickers from 46 |
| Free hands | at peace, and strength 40 or more |
| Nobody would stop it | no other empire credibly guarantees you |

A guarantee is credible while the guarantor is at peace, has strength 40 or more, has an appetite below 60 itself, and your trust is 30 or more. It lasts this year and the next.

So a war between two empires ties their hands, but also removes both as protectors against the third. An empire that wins outright has free hands and more appetite, which is why you sometimes pay the loser in secret.

## One year

1. **News.** Everything the empires do by themselves happens here: wars, recovery, appetite, tells.
2. **Envoys.** Each court sends a demand or an offer: accept, refuse or stall. A stalled demand returns next year, larger, and can't be stalled again. A stalled offer lapses. No court asks for the same thing two years running.
3. **Your move.** Two actions.
4. **Reckoning.** Income, promises, trust, then the invasion check. The screen lists what moved each court.

Nothing the empires do can light a lamp between your move and the invasion check.

Rounds last 8, 12 or 14 years. Pressure rises over the round, scaled to its length.

## Values

- **Appetite and strength** (0 to 100) per empire. **Tension** (0 to 100) per border; from 65 a war is likely. One war at a time.
- **Gold**, **trust** (0 to 100), **secrets** (at most three), **promises** (at most three open).

Giving in to one court raises the appetite of the other two by 2. Each gift a court remembers makes the next one worth 45% of the last; it forgets one gift in four years.

## Promises

Low tolls (2 years), no fortress (4), no guarantee from a named rival (3). Breaking one costs 15 trust, 14 appetite and a grievance. Keeping one gains 4 trust. The interface warns before a tap that breaks a promise.

## Actions

| Action | Effect |
|---|---|
| Send a gift | calms one court, reopens its road |
| Ask for a guarantee | needs trust (40 to 55, by ruler), a dark first lamp, fewer than two grievances; the others take offence. A court that would refuse can't be asked, and the reason is shown |
| Arrange a marriage | calms a court for good; two relatives per round |
| Lend money | strengthens a court; keeps the loser of a war in it; may be discovered during a war |
| Gather a secret | a card, and the court's hidden agenda |
| Sell a secret | gold, and tension between the two |
| Blackmail | uses a card; appetite falls, a grievance is added |
| Forge a letter | tension between two empires; costs trust if discovered |
| Fund rebels | weakens a court; costly if discovered |
| Change tolls, build | the valley |

## Standing and charters

After one third of the round the county becomes a duchy, after two thirds a principality. Each rise lets the player choose one of two charters. A charter unlocks an action for the rest of the round.

| Rise | Charter | Action |
|---|---|---|
| Duchy | Fair | hold a fair: 12 gold for each open road, every court with an open road loses 8 appetite, trust +4. Once in two years |
| Duchy | Post | read the post for 8 gold: two secrets, and the agendas of all three courts. If it comes out, all three are angry |
| Principality | University | an honorary doctorate for 20 gold, one per ruler: −6 appetite and 12 points at the congress |
| Principality | Neutrality | declare neutrality for 25 gold at trust 55 or more: the third lamp is dark at every court for two years. It ends every guarantee, and being caught lying ends it |

## Buildings

Four plots, six types. Toll house (+13 gold, every appetite rises), warehouse (+3 gold per open road, open roads calm more), inn (a secret every second year, and leaks), chancery (forgeries caught 60% less often, trust recovers more slowly), opera house (+3 trust, −5 gold a year), fortress (survives one siege per level, up to two; provokes Radomir).

## Rulers

Each round draws three of eight. If a ruler dies, somebody who was not in the round takes over that empire, and everything the old ruler felt, owed or promised is gone.

| Ruler | Special rule | Tell |
|---|---|---|
| Ottoline of Vardenmark | winning a war calms her for a year, then makes her permanently hungrier | sends a gift when her appetite reaches 50 and she is strong enough to come |
| Casimir of Low Auer | a debt up to 48 keeps his appetite at 50 or less; above it he gets much hungrier | compliments once one more loan would be too many |
| Radomir of Tresk | appetite grows with peace and with your fortress; little interest in an empty valley | praises your walls |
| Florian of Montreval | trust 65 or more calms him, below 50 feeds him, grievances count triple | publishes a pamphlet |
| Halvard the Punctual of Osterby | stalling him counts twice and leaves a grievance; nothing else does; a broken promise costs half | always announces an invasion a year ahead, with the time of day, on every difficulty |
| Isaura of Corvane, regent | guarantees from trust 30 and offers it often. People may begin to ask how old the boy is; she then probably falls the next year, and an unknown heir takes over. Selling a secret about her brings it out at once | changes the subject when anyone mentions birthdays |
| Anselm of Wavern | the second action of a year counts double with him, for better or worse | his envoys contradict each other |
| Sibylle Krantz of the Republic of Brack | with a promise or a guarantee between you her appetite grows slowly, without one very fast. She doesn't invade while she guarantees you. She never forgives a grievance | her letters get shorter |

### Hidden agendas

The characters are always the same, so a returning player knows them. Each ruler therefore also gets one hidden agenda per round, revealed by gathering a secret: hates one rival (favours done there cost you here), wants your road, is vain (gifts count 60% more), or wants your treasury (hungrier while you hold more than 55 gold).

## Invasion and ending

Without a fortress an invasion ends the round. With one, you lose a level and 15 gold, and the invader is weakened.

Roads: all three start open. A road closes only when the player accepts an envoy's demand to close it, and stays closed until that empire gets a gift or its trade offer is accepted. A closed road costs 3 gold a year (6 with a warehouse) and makes its empire hungrier.

Grievances come from broken promises, blackmail, letting an army through, and being caught paying rebels. Each raises appetite every year and costs 9 points at the congress. A court forgives one after two years without a new one.

When all three lamps of an empire are lit, a bar above the choices says so, and whether its army comes this year.

After the last year each ruler signs if trust − appetite, plus ties, minus grievances, reaches 12. Two signatures: independent. Fewer: protectorate. Only "independent" counts as a win.

The three are called one after the other, and the vote that decides comes last. Then a historian gives a verdict in a few sentences. They have a favourite among the three courts, picked from the round's seed, and it shows. Below it stands the round year by year.

## Difficulty

| | Easy | Normal | Hard |
|---|---|---|---|
| Shown | exact numbers and effects | bars, direction of effects | lamps only |
| Announced a year ahead | always | half the time | never |
| Agendas revealed at the start | one | none | none |
| Lies discovered | × 0.7 | × 1 | × 1.2 |
| Starting gold | 45 | 35 | 25 |
| Growth of appetite | × 0.6 | × 1.05 | × 1.0 |

The custom mode sets length, starting gold, growth, discovery and what is shown. What is shown also decides how often invasions are announced and how often rulers give themselves away, as on the difficulty that shows the same.

## The screen

The upper half is the stage of a paper theatre: the valley in the middle, a ruler in each of three seats, three lanterns beside each, mountains that turn red with tension, carts on open roads. The lower half holds everything that is tapped regularly.

The valley shows the state of the round:

| What is seen | What it means |
|---|---|
| carts and people on a road, or a barrier | open or closed |
| the town grows, twice, and more people walk in it | standing |
| bunting between the houses, one walker more | trust 65 or more |
| a shabby town, a single walker | trust below 30 |
| sacks of money, up to three piles | 30, 65 and 120 gold |
| ravens on the roof | secrets in hand |
| shields in front of the town, faded if worthless | guarantees, and whether anybody believes them |
| marks of the charters, the tents of a fair, white flags | what was chosen and what is being done with it |

The curtain falls between two years, and a sign on it names the year. The layers shift a little when the phone is tilted; this can be switched off.

## The first round

There is no separate tutorial. A steward gives at most one piece of advice at a time, when something happens for the first time: the first envoys, a court that wants you, a war, a court with three lit lamps, a promise, and from the third year on how a round is won. Each piece is given once. The advice can be switched off, and switching it on again starts from the beginning.

## Sound

Six short pieces for a small court orchestra and seven signals, all written for this game (`art/music/scores.py`). A piece plays once, then half a minute of quiet follows.

| Piece | When |
|---|---|
| Entrance of a Small Power | start screen |
| The Council Meets, Carts on the Road | by turns, while nobody is about to invade |
| Three Lanterns | a court has three lit lamps or has announced its army; not again within four minutes |
| Somebody Else's War | a war breaks out between two empires |
| Sarabande for Three Signatures | congress |

The effects are recordings: paper, a stamp, coins, a quill, the curtain, a hammer, a gate, a raven for a new secret, a bell for an announced army, a drum for a war. Music and sounds are switched separately. The game makes no sound in the background and doesn't stop music from another app.

## Changing the texts

Menu, "Edit the texts": tap any sentence in the game or search for it, rewrite it, and see it in place. Changes stay on the device and can be exported as JSON. `npm run texts -- file.json` writes them into `texts/en`. Words in curly brackets are filled in by the game; the editor says so when one goes missing.

## Planned

- Phase 4: icon, release build, adjustments from logged rounds.
- Later: German texts.
