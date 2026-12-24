# Simulation report

1000 rounds per player and difficulty, 12 years. Written by `npm run sim`.

## Results

Independent / protectorate / annexed

| Player | easy | normal | hard |
| --- | --- | --- | --- |
| random | **4.8%** / 19% / 76% | **0.2%** / 2.0% / 98% | **0.1%** / 0.3% / 100% |
| cautious | **65%** / 19% / 16% | **13%** / 11% / 77% | **12%** / 3.1% / 85% |
| greedy | **0.0%** / 4.4% / 96% | **0.0%** / 0.2% / 100% | **0.0%** / 0.0% / 100% |
| liar | **25%** / 48% / 27% | **1.2%** / 11% / 88% | **0.6%** / 2.7% / 97% |
| skilled | **100%** / 0.4% / 0.0% | **82%** / 11% / 7.0% | **41%** / 9.0% / 50% |
| trick:guarantees | **5.6%** / 13% / 81% | **0.3%** / 1.9% / 98% | **0.8%** / 1.3% / 98% |
| trick:gifts | **64%** / 9.1% / 27% | **9.0%** / 4.2% / 87% | **7.9%** / 1.3% / 91% |
| trick:forgery | **12%** / 27% / 61% | **0.4%** / 2.5% / 97% | **0.1%** / 0.8% / 99% |
| trick:rebels | **11%** / 31% / 59% | **0.2%** / 2.8% / 97% | **0.4%** / 1.0% / 99% |
| trick:walls | **42%** / 53% / 5.0% | **8.2%** / 32% / 60% | **6.3%** / 13% / 81% |
| trick:blackmail | **16%** / 68% / 16% | **0.3%** / 11% / 89% | **0.4%** / 4.2% / 95% |
| trick:loans | **49%** / 4.9% / 46% | **8.1%** / 1.3% / 91% | **6.1%** / 0.8% / 93% |

## What ended the rounds: easy

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 29% | 17% |
| casimir | 26% | 15% |
| radomir | 25% | 14% |
| florian | 19% | 11% |

| Lamp that lit last | Share |
| --- | --- |
| all three were already lit | 100% |

### Skilled player: easy

Average year of annexation: 0.0. Wars per round: 2.5. Sieges survived: 0. Same pair of actions as the year before: 4.7%. Actions left unused: 16%. Secretly paid the losing side of a war: in 71% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 28% | 100% | 100% | 100% |
| guarantee | 1.7% | 28% | 99% | 100% |
| marriage | 2.7% | 48% | 99% | 100% |
| lend | 15% | 96% | 100% | 97% |
| gather | 9.7% | 97% | 100% | 100% |
| sell | 13% | 96% | 100% | 100% |
| blackmail | 2.3% | 34% | 99% | 100% |
| forge | 2.9% | 44% | 99% | 100% |
| rebels | 1.4% | 24% | 99% | 100% |
| tolls | 4.2% | 67% | 100% | 99% |
| build | 19% | 100% | 100% | - |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 24% | 100% | 100% |
| warehouse | 85% | 100% | 98% |
| inn | 96% | 100% | 100% |
| chancery | 86% | 100% | 99% |
| opera | 72% | 100% | 99% |
| fortress | 17% | 99% | 100% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 100% (all rounds 100%) |
| casimir | 100% (all rounds 100%) |
| radomir | 99% (all rounds 100%) |
| florian | 100% (all rounds 100%) |

Answers to envoys: refuse 36%, accept 44%, stall 21%.

## What ended the rounds: normal

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 32% | 35% |
| casimir | 26% | 29% |
| radomir | 24% | 26% |
| florian | 18% | 20% |

| Lamp that lit last | Share |
| --- | --- |
| Wants you | 37% |
| all three were already lit | 35% |
| Free hands | 13% |
| Wants you + Free hands | 5.4% |
| Nobody would stop it | 5.0% |
| Wants you + Nobody would stop it | 4.1% |
| Free hands + Nobody would stop it | 0.3% |
| Wants you + Free hands + Nobody would stop it | 0.2% |

### Skilled player: normal

Average year of annexation: 6.8. Wars per round: 2.6. Sieges survived: 48. Same pair of actions as the year before: 2.7%. Actions left unused: 16%. Secretly paid the losing side of a war: in 58% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 25% | 99% | 83% | 18% |
| guarantee | 5.6% | 59% | 79% | 86% |
| marriage | 4.7% | 72% | 85% | 75% |
| lend | 14% | 92% | 84% | 55% |
| gather | 14% | 96% | 83% | 53% |
| sell | 9.5% | 86% | 84% | 68% |
| blackmail | 6.6% | 69% | 82% | 83% |
| forge | 3.5% | 50% | 76% | 88% |
| rebels | 2.1% | 31% | 74% | 86% |
| tolls | 5.1% | 69% | 82% | 82% |
| build | 11% | 91% | 84% | 61% |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 7.0% | 93% | 81% |
| warehouse | 46% | 92% | 74% |
| inn | 56% | 86% | 77% |
| chancery | 44% | 86% | 79% |
| opera | 44% | 95% | 72% |
| fortress | 12% | 74% | 83% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 88% (all rounds 82%) |
| casimir | 80% (all rounds 82%) |
| radomir | 80% (all rounds 82%) |
| florian | 80% (all rounds 82%) |

Answers to envoys: accept 51%, refuse 29%, stall 20%.

## What ended the rounds: hard

| Annexed by | Share | per round it was in |
| --- | --- | --- |
| ottoline | 33% | 40% |
| casimir | 26% | 31% |
| radomir | 22% | 27% |
| florian | 19% | 22% |

| Lamp that lit last | Share |
| --- | --- |
| Wants you | 60% |
| Free hands | 15% |
| Nobody would stop it | 8.3% |
| Wants you + Free hands | 7.6% |
| Wants you + Nobody would stop it | 5.9% |
| all three were already lit | 1.7% |
| Free hands + Nobody would stop it | 0.8% |
| Wants you + Free hands + Nobody would stop it | 0.7% |

### Skilled player: hard

Average year of annexation: 8.6. Wars per round: 2.5. Sieges survived: 85. Same pair of actions as the year before: 4.9%. Actions left unused: 23%. Secretly paid the losing side of a war: in 53% of rounds.

| Action | Share of actions | Used in rounds | Wins when used | Wins when not |
| --- | --- | --- | --- | --- |
| gift | 16% | 90% | 44% | 11% |
| guarantee | 7.6% | 62% | 41% | 41% |
| marriage | 3.1% | 44% | 47% | 37% |
| lend | 17% | 89% | 46% | 4.5% |
| gather | 15% | 91% | 44% | 14% |
| sell | 5.9% | 60% | 49% | 29% |
| blackmail | 9.0% | 73% | 40% | 44% |
| forge | 3.7% | 47% | 34% | 47% |
| rebels | 8.1% | 56% | 38% | 45% |
| tolls | 8.5% | 79% | 38% | 53% |
| build | 6.2% | 65% | 49% | 27% |

| Building | Built in rounds | Wins with | Wins without |
| --- | --- | --- | --- |
| toll | 1.0% | 60% | 41% |
| warehouse | 28% | 62% | 33% |
| inn | 20% | 44% | 40% |
| chancery | 22% | 49% | 39% |
| opera | 18% | 66% | 36% |
| fortress | 8.7% | 41% | 41% |

| Ruler not in the round | Wins |
| --- | --- |
| ottoline | 64% (all rounds 41%) |
| casimir | 30% (all rounds 41%) |
| radomir | 40% (all rounds 41%) |
| florian | 31% (all rounds 41%) |

Answers to envoys: refuse 23%, accept 57%, stall 20%.
