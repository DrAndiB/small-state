# Design

State: end of phase 1. Parts marked *(phase 3)* are planned and not built. Numbers live in `config/balance.ts`; the ones here are the current values.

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

## Buildings

Four plots, six types. Toll house (+13 gold, every appetite rises), warehouse (+3 gold per open road, open roads calm more), inn (a secret every second year, and leaks), chancery (forgeries caught 60% less often, trust recovers more slowly), opera house (+3 trust, −5 gold a year), fortress (survives one siege per level, up to two; provokes Radomir).

## Rulers

Each round draws three. Built: Ottoline, Casimir, Radomir, Florian. If a ruler dies, the one who was not drawn takes over that empire.

| Ruler | Special rule | Tell |
|---|---|---|
| Ottoline of Vardenmark | winning a war calms her for a year, then makes her permanently hungrier | sends a gift when her appetite reaches 50 |
| Casimir of Low Auer | a debt up to 48 keeps his appetite at 50 or less; above it he gets much hungrier | compliments once one more loan would be too many |
| Radomir of Tresk | appetite grows with peace and with your fortress; little interest in an empty valley | praises your walls |
| Florian of Montreval | trust 65 or more calms him, below 50 feeds him, grievances count triple | publishes a pamphlet |

*(phase 3)* Halvard the Punctual of Osterby (was Baldric), Isaura of Corvane, Anselm (land to be renamed, was Tarn), Sibylle Krantz of the Republic of Brack.

### Hidden agendas

The characters are always the same, so a returning player knows them. Each ruler therefore also gets one hidden agenda per round, revealed by gathering a secret: hates one rival (favours done there cost you here), wants your road, is vain (gifts count 60% more), or wants your treasury (hungrier while you hold more than 55 gold).

## Invasion and ending

Without a fortress an invasion ends the round. With one, you lose a level and 15 gold, and the invader is weakened.

Roads: all three start open. A road closes only when the player accepts an envoy's demand to close it, and stays closed until that empire gets a gift or its trade offer is accepted. A closed road costs 3 gold a year (6 with a warehouse) and makes its empire hungrier.

Grievances come from broken promises, blackmail, letting an army through, and being caught paying rebels. Each raises appetite every year and costs 9 points at the congress. A court forgives one after two years without a new one.

When all three lamps of an empire are lit, a bar above the choices says so, and whether its army comes this year.

After the last year each ruler signs if trust − appetite, plus ties, minus grievances, reaches 12. Two signatures: independent. Fewer: protectorate. Only "independent" counts as a win.

## Difficulty

| | Easy | Normal | Hard |
|---|---|---|---|
| Shown | exact numbers and effects | bars, direction of effects | lamps only |
| Announced a year ahead | always | half the time | never |
| Agendas revealed at the start | one | none | none |
| Lies discovered | × 0.7 | × 1 | × 1.2 |
| Starting gold | 45 | 35 | 25 |
| Growth of appetite | × 0.6 | × 1.05 | × 1.0 |

*(phase 3)* Custom mode: length, starting gold, growth, preview, discovery.

## The screen

One picture: the valley in the middle, an empire in each of three sectors, lamps and bars beside each name, tension on the borders, carts on open roads. Everything you tap regularly is in the lower half.

## Planned

- *(phase 2)* Three visual directions as mockups of the same screen, one of them a hand-coloured engraved map.
- *(phase 3)* Standing and charters with new actions, the living valley, the historian, sound and music, a tutorial inside the first round, custom mode, the edit mode for texts.
- *(phase 4)* Icon, release build, adjustments from logged rounds.
