# Simulation report

1000 rounds per player and difficulty, 12 years. Written by `npm run sim`.

## Results

Independent / protectorate / annexed

| Player | easy | normal | hard |
| --- | --- | --- | --- |
| random | **2.9%** / 19% / 78% | **0.1%** / 2.2% / 98% | **0.0%** / 0.2% / 100% |
| cautious | **52%** / 29% / 20% | **9.9%** / 10% / 80% | **8.1%** / 5.0% / 87% |
| greedy | **0.0%** / 4.4% / 96% | **0.0%** / 0.2% / 100% | **0.0%** / 0.0% / 100% |
| liar | **4.7%** / 62% / 33% | **0.1%** / 8.5% / 91% | **0.0%** / 1.7% / 98% |
| skilled | **99%** / 0.8% / 0.1% | **76%** / 16% / 7.8% | **37%** / 12% / 51% |
| trick:guarantees | **4.7%** / 13% / 82% | **0.3%** / 1.6% / 98% | **0.6%** / 1.3% / 98% |
| trick:gifts | **59%** / 13% / 28% | **7.5%** / 5.3% / 87% | **6.3%** / 2.1% / 92% |
| trick:forgery | **9.7%** / 29% / 61% | **0.5%** / 2.4% / 97% | **0.1%** / 0.8% / 99% |
| trick:rebels | **8.8%** / 33% / 58% | **0.1%** / 2.8% / 97% | **0.3%** / 1.1% / 99% |
| trick:walls | **36%** / 59% / 5.4% | **6.2%** / 33% / 61% | **5.4%** / 13% / 82% |
| trick:blackmail | **0.2%** / 73% / 26% | **0.0%** / 5.2% / 95% | **0.0%** / 1.8% / 98% |
| trick:loans | **46%** / 7.3% / 47% | **7.2%** / 2.0% / 91% | **5.2%** / 0.8% / 94% |

## What ended the rounds: easy

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 28% | 17% |
| casimir | 26% | 15% |
| radomir | 25% | 15% |
| florian | 21% | 12% |

| Lamp that lit last | Share |
| --- | --- |
| all three were already lit | 100% |

### Skilled player: easy

Average year of annexation: 10.0. Wars per round: 2.5. Sieges survived: 0. Same pair of actions as the year before: 5.0%. Actions left unused: 16%. Secretly paid the losing side of a war: in 73% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 28% | 100% | 99% | 100% |
| guarantee | 1.8% | 28% | 98% | 100% |
| marriage | 2.9% | 50% | 98% | 100% |
| lend | 15% | 97% | 99% | 97% |
| gather | 9.6% | 97% | 99% | 100% |
| sell | 14% | 97% | 99% | 93% |
| blackmail | 1.2% | 19% | 96% | 100% |
| forge | 3.0% | 46% | 99% | 99% |
| rebels | 1.3% | 24% | 99% | 99% |
| tolls | 4.2% | 68% | 99% | 100% |
| build | 19% | 100% | 99% | - |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 23% | 100% | 99% |
| warehouse | 84% | 100% | 96% |
| inn | 95% | 99% | 100% |
| chancery | 86% | 99% | 99% |
| opera | 72% | 100% | 97% |
| fortress | 16% | 99% | 99% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 100% (all rounds 99%) |
| casimir | 100% (all rounds 99%) |
| radomir | 98% (all rounds 99%) |
| florian | 98% (all rounds 99%) |

Answers to envoys: refuse 36%, accept 43%, stall 21%.

## What ended the rounds: normal

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 31% | 35% |
| casimir | 26% | 29% |
| radomir | 24% | 27% |
| florian | 18% | 20% |

| Lamp that lit last | Share |
| --- | --- |
| Wants you | 37% |
| all three were already lit | 35% |
| Free hands | 13% |
| Wants you + Free hands | 5.6% |
| Nobody would stop it | 5.0% |
| Wants you + Nobody would stop it | 4.2% |
| Free hands + Nobody would stop it | 0.3% |
| Wants you + Free hands + Nobody would stop it | 0.3% |

### Skilled player: normal

Average year of annexation: 7.1. Wars per round: 2.6. Sieges survived: 47. Same pair of actions as the year before: 2.8%. Actions left unused: 16%. Secretly paid the losing side of a war: in 59% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 25% | 99% | 77% | 8.3% |
| guarantee | 6.1% | 62% | 73% | 81% |
| marriage | 4.8% | 74% | 77% | 72% |
| lend | 14% | 92% | 79% | 44% |
| gather | 13% | 96% | 77% | 53% |
| sell | 10% | 87% | 78% | 59% |
| blackmail | 5.4% | 60% | 72% | 81% |
| forge | 3.4% | 48% | 68% | 83% |
| rebels | 2.2% | 33% | 66% | 81% |
| tolls | 5.0% | 68% | 75% | 78% |
| build | 11% | 91% | 78% | 51% |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 7.6% | 89% | 75% |
| warehouse | 46% | 89% | 64% |
| inn | 55% | 79% | 72% |
| chancery | 43% | 81% | 71% |
| opera | 43% | 92% | 63% |
| fortress | 12% | 73% | 76% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 87% (all rounds 76%) |
| casimir | 70% (all rounds 76%) |
| radomir | 73% (all rounds 76%) |
| florian | 72% (all rounds 76%) |

Answers to envoys: accept 51%, refuse 29%, stall 20%.

## What ended the rounds: hard

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 33% | 40% |
| casimir | 26% | 31% |
| radomir | 22% | 27% |
| florian | 19% | 23% |

| Lamp that lit last | Share |
| --- | --- |
| Wants you | 60% |
| Free hands | 15% |
| Nobody would stop it | 8.1% |
| Wants you + Free hands | 7.9% |
| Wants you + Nobody would stop it | 5.8% |
| all three were already lit | 1.8% |
| Free hands + Nobody would stop it | 0.8% |
| Wants you + Free hands + Nobody would stop it | 0.7% |

### Skilled player: hard

Average year of annexation: 8.5. Wars per round: 2.5. Sieges survived: 96. Same pair of actions as the year before: 4.7%. Actions left unused: 23%. Secretly paid the losing side of a war: in 56% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 15% | 90% | 40% | 9.0% |
| guarantee | 8.0% | 63% | 39% | 33% |
| marriage | 3.2% | 45% | 44% | 32% |
| lend | 17% | 88% | 42% | 3.4% |
| gather | 15% | 91% | 39% | 17% |
| sell | 6.3% | 61% | 44% | 26% |
| blackmail | 8.2% | 69% | 35% | 42% |
| forge | 3.7% | 47% | 31% | 43% |
| rebels | 8.2% | 57% | 34% | 41% |
| tolls | 8.5% | 77% | 35% | 43% |
| build | 6.3% | 66% | 43% | 25% |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 1.0% | 60% | 37% |
| warehouse | 29% | 56% | 30% |
| inn | 20% | 35% | 38% |
| chancery | 22% | 43% | 36% |
| opera | 18% | 62% | 32% |
| fortress | 9.7% | 38% | 37% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 57% (all rounds 37%) |
| casimir | 25% (all rounds 37%) |
| radomir | 37% (all rounds 37%) |
| florian | 28% (all rounds 37%) |

Answers to envoys: refuse 23%, accept 57%, stall 20%.
