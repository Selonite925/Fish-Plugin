# Fish-plugin Balance Formula

This is the shared coin-equivalent model for health-related effects and random fishing rewards. The helpers live in `lib/value-formula.js`; `lib/balance-audit.js` recomputes the current health-point rate from the fish pools so tests catch drift when the fishing economy changes.

## Health Point Value

Use the default deep-sea setup as the reference: base catch rate, the current rarity weights, average fish value within each rarity, the ordinary deep-sea fishball rate, and the base health cost per cast.

```text
expected coins per cast
  = base catch rate
    * (weighted average sell value per catch
       + ordinary fishball rate * weighted average internal fish value)

coins per health point
  = expected coins per cast / base health cost per cast * safety factor
```

The 0.75 safety factor discounts for fishing variance, time, and fish that are collected rather than sold. With the current pools this rounds to `2.42` fish eggs per health point. Keep `HEALTH_POINT_COIN_VALUE` in `lib/value-formula.js` synchronized with `deriveHealthPointCoinValue()`; `scripts/test-health-value-formula.js` enforces that.

Health limits are valued at `440` for static percentage-potion lottery estimates: base 200 + 10 tank levels * 20 + 8 harbor levels * 5. Actual percentage-potion healing still uses the player's current health limit and is capped by missing health when applied.

## Reusable Conversions

- Fish eggs: face value, one egg equals one coin-equivalent.
- Health: `health points * 2.42`, rounded to the nearest fish egg.
- Bait: `units * pack price / pack size`; use actual lottery value instead where the game deliberately assigns a promotional value.
- Percentage potion: restore percent * reference/current health limit * health-point value.
- Random outcomes: `sum(probability * outcome coin-equivalent)`; probabilities may be weights and are normalized by the helper.

`getFishingOutcomeFishEggValue()` and `getExpectedFishingOutcomeFishEggValue()` implement the shared conversions. For a new fishing item, estimate the marginal value relative to the baseline setup, then compare its expected coin gain with the expected health cost. Do not count both the fish's full value and the fishball payout as the same reward; the fishball is an additional fraction of internal value.

## Recent Calibration

### Manual events and tide signals, December 2026

- A ticket uses the value of one ticket in the ordinary lottery pool (58 eggs). The 30 story actions have expected immediate values of 33.48 to 77.24 eggs. Their unweighted mean is 49.07, or 5.89 per eligible manual cast at a 12% encounter rate. This uses the missing-bait coin fallback and assumes sufficient coins and health to pay losses. Actual losses stop at zero.
- Roll one independent short effect after resolving the primary ending. Positive / negative chances are 32% / 8% after a gain, 12% / 38% after a loss, 42% / 22% on following a deep-sea event, and 22% / 8% on resting. Split each sign equally across catch rate, rarity and weight. The remaining probability leaves the current state unchanged.
- Sum marginal effect values across remaining casts. For catch rate use `delta probability × value per catch`. For rarity use `catch probability × sum(delta normalized weight × mean catch value in that band)`. For body changes use the mean difference in sale value after applying template limits. Subtract the lost future value of any replaced effect. Do not price an overwritten effect twice.
- Manual rest restores 6 HP, plus 8 with 夜班灯鱼. Manual tracking increases the next deep-sea cast by 8 percentage points, with damage scaled by 1.5 before reductions and integer rounding. Automatic events keep their previous 0.3 percentage point bonus and damage scale.
- First roll rarity. Apply rod targeting and survey, then try a missing seasonal fish at 22% (35% epic, 55% legendary), then signal focus at 24% normally, 44% after the first distinct hit, or 52% during the four-cast run. These are conditional selection chances. They never upgrade the rolled rarity. Standard external-effect scaling applies. The run also grants 4 percentage points to catch rate.
- Stamps pay only for missing archived species, once per species. No live-season bypass or retroactive free draw. Floats are permanent cosmetics with zero coin value.

Run `node scripts/simulate-tide-season.js first_light_2027` for a fixed-seed check. Each profile uses 500 full January seasons in the pond with fixed casts and rates, empty-cast protection and daily signals. The model excludes gear, trades, quest effects, extra tickets and changes in player behavior.

| Daily casts | Base catch rate | Mean distinct species of 12 | Completion | Mean runs | Mean stamps |
| --- | --- | --- | --- | --- | --- |
| 10 | 20% | 9.49 | 6.4% | 3.16 | 33.85 |
| 20 | 35% | 11.76 | 78.2% | 18.44 | 126.05 |
| 30 | 50% | 11.97 | 97.0% | 28.75 | 244.29 |

### Health

- The six health potions use the same 2.42 rate; their listed lottery values are 85, 182, 315, 106, 266, and 479 eggs at the 440-point reference limit.
- `零点灯鱼` now costs 1 extra health point per cast and adds 0.09 fishball rate. At the baseline catch rate, the added fishball value is about 2.75 eggs per cast versus 2.42 eggs of health cost, making it a near-even risk/reward effect.
- Health on the player record is shared across groups for the day. A higher harbor capacity remains available during that fishing day, then the limit is recalculated from the current harbor after the daily refresh so expired group buffs do not grant a permanent cap.
