# Simulation report

1000 rounds per player and difficulty, 12 years. Written by `npm run sim`.

## Results

Independent / protectorate / annexed

| Player | easy | normal | hard |
| --- | --- | --- | --- |
| random | **5.1%** / 18% / 77% | **0.0%** / 1.9% / 98% | **0.0%** / 0.4% / 100% |
| cautious | **69%** / 17% / 14% | **16%** / 7.8% / 76% | **13%** / 4.3% / 83% |
| greedy | **0.0%** / 4.5% / 96% | **0.0%** / 0.3% / 100% | **0.0%** / 0.0% / 100% |
| liar | **29%** / 45% / 26% | **1.0%** / 9.1% / 90% | **0.6%** / 2.9% / 97% |
| skilled | **100%** / 0.1% / 0.0% | **83%** / 10% / 6.7% | **46%** / 11% / 43% |
| trick:guarantees | **3.7%** / 12% / 84% | **0.2%** / 1.1% / 99% | **0.0%** / 0.6% / 99% |
| trick:gifts | **66%** / 8.9% / 25% | **9.0%** / 6.8% / 84% | **7.0%** / 2.0% / 91% |
| trick:forgery | **10%** / 26% / 63% | **0.3%** / 3.0% / 97% | **0.3%** / 1.2% / 99% |
| trick:rebels | **8.7%** / 30% / 62% | **0.0%** / 2.3% / 98% | **0.1%** / 0.6% / 99% |
| trick:walls | **45%** / 48% / 7.1% | **8.8%** / 30% / 61% | **7.1%** / 13% / 80% |
| trick:blackmail | **16%** / 67% / 17% | **0.2%** / 8.5% / 91% | **0.0%** / 3.8% / 96% |
| trick:loans | **49%** / 3.2% / 48% | **8.5%** / 2.3% / 89% | **6.5%** / 0.5% / 93% |

## What ended the rounds: easy

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 28% | 16% |
| casimir | 27% | 16% |
| radomir | 26% | 15% |
| florian | 20% | 11% |

| Lamp that lit last | Share |
| --- | --- |
| all three were already lit | 100% |

### Skilled player: easy

Average year of annexation: 0.0. Wars per round: 2.5. Sieges survived: 0. Same pair of actions as the year before: 4.8%. Actions left unused: 17%. Secretly paid the losing side of a war: in 72% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 29% | 100% | 100% | - |
| guarantee | 0.4% | 7.0% | 100% | 100% |
| marriage | 2.8% | 48% | 100% | 100% |
| lend | 15% | 97% | 100% | 100% |
| gather | 9.5% | 95% | 100% | 100% |
| sell | 13% | 96% | 100% | 100% |
| blackmail | 1.7% | 26% | 100% | 100% |
| forge | 3.0% | 46% | 100% | 100% |
| rebels | 1.4% | 24% | 100% | 100% |
| tolls | 4.4% | 68% | 100% | 100% |
| build | 20% | 100% | 100% | - |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 27% | 100% | 100% |
| warehouse | 85% | 100% | 100% |
| inn | 95% | 100% | 100% |
| chancery | 89% | 100% | 100% |
| opera | 74% | 100% | 100% |
| fortress | 13% | 100% | 100% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 100% (all rounds 100%) |
| casimir | 100% (all rounds 100%) |
| radomir | 100% (all rounds 100%) |
| florian | 100% (all rounds 100%) |

Answers to envoys: stall 20%, accept 44%, refuse 36%.

## What ended the rounds: normal

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 32% | 36% |
| casimir | 25% | 27% |
| radomir | 25% | 27% |
| florian | 19% | 20% |

| Lamp that lit last | Share |
| --- | --- |
| Wants you | 36% |
| all three were already lit | 34% |
| Free hands | 14% |
| Nobody would stop it | 5.6% |
| Wants you + Free hands | 5.6% |
| Wants you + Nobody would stop it | 4.2% |
| Wants you + Free hands + Nobody would stop it | 0.4% |
| Free hands + Nobody would stop it | 0.3% |

### Skilled player: normal

Average year of annexation: 7.8. Wars per round: 2.6. Sieges survived: 58. Same pair of actions as the year before: 3.0%. Actions left unused: 18%. Secretly paid the losing side of a war: in 58% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 25% | 99% | 84% | 50% |
| guarantee | 3.1% | 37% | 82% | 83% |
| marriage | 4.6% | 72% | 85% | 79% |
| lend | 14% | 93% | 85% | 54% |
| gather | 14% | 96% | 84% | 68% |
| sell | 10% | 88% | 85% | 70% |
| blackmail | 6.8% | 71% | 83% | 84% |
| forge | 3.7% | 51% | 79% | 88% |
| rebels | 2.2% | 32% | 76% | 86% |
| tolls | 5.3% | 70% | 82% | 85% |
| build | 12% | 91% | 85% | 69% |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 6.0% | 92% | 83% |
| warehouse | 46% | 94% | 74% |
| inn | 59% | 85% | 80% |
| chancery | 44% | 88% | 79% |
| opera | 45% | 94% | 74% |
| fortress | 15% | 79% | 84% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 91% (all rounds 83%) |
| casimir | 79% (all rounds 83%) |
| radomir | 82% (all rounds 83%) |
| florian | 79% (all rounds 83%) |

Answers to envoys: accept 51%, refuse 29%, stall 20%.

## What ended the rounds: hard

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 32% | 39% |
| casimir | 26% | 31% |
| radomir | 23% | 28% |
| florian | 19% | 23% |

| Lamp that lit last | Share |
| --- | --- |
| Wants you | 59% |
| Free hands | 15% |
| Nobody would stop it | 9.5% |
| Wants you + Free hands | 8.0% |
| Wants you + Nobody would stop it | 6.0% |
| all three were already lit | 1.5% |
| Free hands + Nobody would stop it | 0.8% |
| Wants you + Free hands + Nobody would stop it | 0.7% |

### Skilled player: hard

Average year of annexation: 8.8. Wars per round: 2.6. Sieges survived: 82. Same pair of actions as the year before: 4.8%. Actions left unused: 24%. Secretly paid the losing side of a war: in 59% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 16% | 93% | 49% | 9.3% |
| guarantee | 4.5% | 46% | 45% | 47% |
| marriage | 3.3% | 48% | 47% | 45% |
| lend | 18% | 90% | 50% | 11% |
| gather | 16% | 93% | 48% | 17% |
| sell | 6.0% | 59% | 53% | 35% |
| blackmail | 9.5% | 75% | 45% | 49% |
| forge | 3.7% | 45% | 38% | 52% |
| rebels | 8.7% | 62% | 41% | 53% |
| tolls | 7.7% | 76% | 46% | 46% |
| build | 6.5% | 67% | 53% | 31% |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 1.6% | 38% | 46% |
| warehouse | 28% | 68% | 37% |
| inn | 24% | 49% | 45% |
| chancery | 22% | 54% | 44% |
| opera | 20% | 67% | 41% |
| fortress | 8.5% | 48% | 46% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 69% (all rounds 46%) |
| casimir | 36% (all rounds 46%) |
| radomir | 43% (all rounds 46%) |
| florian | 34% (all rounds 46%) |

Answers to envoys: refuse 23%, accept 58%, stall 19%.
