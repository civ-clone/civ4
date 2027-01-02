// How an assault on a city would go, soldier after soldier: what each of them wears down helps the next, which no one's
//  chance by itself can tell. Fought out with the rules battles are fought by, and dice of its own.
import {
  Side,
  fight,
  firstStrikes,
  sideOf,
  withdrawal,
} from '../../unit/lib/battle';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { chanceAgainst } from './odds';
import { cityDefence } from '../../culture/lib/defence';
import { defines } from '../../tables/defines';
import { modified } from '../../unit/lib/modifiers';
import { shellOn } from '../../unit/lib/strikeAround';
import strength from '@civ-clone/core-unit/strength';
import { takesCities } from '../../unit/lib/capture';
import { unitEntry } from '../../unit/unitTable';

const { MAX_HIT_POINTS } = defines;

/** How many times it's fought out. */
const TIMES = 200;

/** Whether `unit` is there to wear down all who hold a city, whatever becomes of it. */
export const isSiegeEngine = (unit: Unit): boolean =>
  unitEntry(unit)?.combatType === 'Siege';

/** Dice that fall the same way each time, so that looking ahead takes none of the game's luck. */
const dice = (): (() => number) => {
  let last = 20011;

  return () => (last = (last * 48271) % 2147483647) / 2147483647;
};

/** `defence`, of a unit that's `base` by itself, with `percent` less added to it. */
const without = (defence: number, base: number, percent: number): number =>
  percent <= 0 || base <= 0
    ? defence
    : modified(
        base,
        (defence >= base
          ? (100 * defence) / base - 100
          : 100 - (100 * base) / defence) - percent
      );

/** In the order they go: those who wear down everybody there, and then whoever is likeliest to win. */
export const inOrder = (
  soldiers: Unit[],
  others: Unit[],
  game: Game
): { chance: number; isFirst: boolean; unit: Unit }[] =>
  soldiers
    .map((unit) => ({
      unit,
      chance: chanceAgainst(unit, others, game),
      isFirst: isSiegeEngine(unit),
    }))
    .sort(
      (a, b) => Number(b.isFirst) - Number(a.isFirst) || b.chance - a.chance
    );

/**
 * How likely `soldiers`, one after another, are to be rid of all `others` who hold `city`, with somebody left to take it.
 *  `worn` is what part of the city's own defences will have been brought down by then.
 */
export const assaultOdds = (
  soldiers: Unit[],
  others: Unit[],
  city: City,
  worn: number,
  game: Game
): number => {
  if (others.length === 0) {
    return soldiers.some(takesCities) ? 1 : 0;
  }

  // Whom each would meet, unhurt: what's left of anybody is counted as it goes.
  const army = inOrder(soldiers, others, game).map(({ unit }) => ({
      unit,
      away: withdrawal(unit, game),
      limit: unitEntry(unit)?.combatLimit ?? MAX_HIT_POINTS,
      most: unitEntry(unit)?.collateralDamage
        ? unitEntry(unit)!.collateralDamageMaxUnits ?? 0
        : 0,
      takes: takesCities(unit),
      foes: others.map((other) => {
        const [attack, defence] = strength(unit, other, game.rules),
          [sure, chance] = firstStrikes(unit, other, game),
          [theirSure, theirChance] = firstStrikes(other, unit, game),
          entry = unitEntry(other);

        return {
          attacker: sideOf(unit, attack.value(), 0),
          defence: without(
            (defence.value() * MAX_HIT_POINTS) / other.hitPoints()[0],
            entry?.combat ?? 0,
            entry?.noDefensiveBonus
              ? 0
              : worn *
                  cityDefence(
                    city,
                    !unitEntry(unit)?.ignoreBuildingDefense,
                    game
                  )
          ),
          shell: shellOn(unit, other, game),
          strikes: [sure, chance, theirSure, theirChance] as const,
        };
      }),
    })),
    random = dice(),
    some = ([sure, chance]: readonly [number, number]): number =>
      sure + Math.floor(random() * (chance + 1));

  const isTaken = (): boolean => {
    const left = others.map((other) => other.hitPoints()[0]);
    let takers = army.filter(({ takes }) => takes).length;

    for (const { away, foes, limit, most, takes } of army) {
      const at = left.reduce(
        (best, health, index) =>
          health > 0 &&
          (best < 0 ||
            foes[index]!.defence * health > foes[best]!.defence * left[best]!)
            ? index
            : best,
        -1
      );

      if (at < 0) {
        break;
      }

      const { attacker, defence, strikes } = foes[at]!,
        health = left[at]!,
        defender: Side = {
          strength: (defence * health) / MAX_HIT_POINTS,
          firepower: (defence * (1 + health / MAX_HIT_POINTS)) / 2,
          hitPoints: health,
          firstStrikes: some([strikes[2], strikes[3]]),
        },
        { defenderLost, ended } = fight(
          { ...attacker, firstStrikes: some([strikes[0], strikes[1]]) },
          defender,
          random,
          { limit, withdrawal: away }
        );

      left[at] = ended === 'attacker' ? 0 : health - defenderLost;

      if (ended === 'defender' && takes) {
        takers--;
      }

      // The soundest of the rest are the likeliest to be hit, and none is finished off.
      left
        .map((_, index) => index)
        .filter((index) => index !== at && left[index]! > 0)
        .sort((a, b) => left[b]! - left[a]!)
        .slice(0, most)
        .forEach((index) => {
          const { shell } = foes[index]!;

          if (shell !== null) {
            left[index] = Math.min(
              left[index]!,
              Math.max(MAX_HIT_POINTS - shell.most, left[index]! - shell.damage)
            );
          }
        });
    }

    return takers > 0 && left.every((health) => health <= 0);
  };

  let taken = 0;

  for (let time = 0; time < TIMES; time++) {
    taken += isTaken() ? 1 : 0;
  }

  return taken / TIMES;
};
