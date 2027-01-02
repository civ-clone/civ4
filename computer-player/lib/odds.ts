import {
  Side,
  firstStrikes,
  sideOf,
  termsOf,
  withdrawal,
} from '../../unit/lib/battle';
import { CombatGame } from '../../unit/lib/modifiers';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { defines } from '../../tables/defines';
import strength from '@civ-clone/core-unit/strength';

/**
 * How likely `attacker` is to win or get away, if it takes `hitsToWin` rounds won to beat `defender` and
 *  `hitsToLose` lost to be beaten, each round won `chance` of the time.
 */
export const winning = (
  chance: number,
  hitsToWin: number,
  hitsToLose: number
): number => {
  // All the ways to win the last of them having lost so many on the way.
  let odds = 0,
    way = chance ** hitsToWin;

  for (let lost = 0; lost < hitsToLose; lost++) {
    odds += way;
    way *= ((hitsToWin + lost) * (1 - chance)) / (lost + 1);
  }

  return odds;
};

/** `winning`, where one that strikes first takes part of a round fewer: part of the way from the one to the other. */
const winningAbout = (
  chance: number,
  hitsToWin: number,
  hitsToLose: number
): number => {
  const [win, lose] = [Math.floor(hitsToWin), Math.floor(hitsToLose)],
    at = winning(chance, win, lose),
    part = hitsToWin - win + (hitsToLose - lose);

  return part === 0
    ? at
    : at +
        (winning(chance, Math.ceil(hitsToWin), Math.ceil(hitsToLose)) - at) *
          part;
};

/** How likely `attacker` is to beat `defender`, at `attack` against `defence`, or to get away from it. */
export const oddsOf = (
  attacker: Unit,
  defender: Unit,
  attack: number,
  defence: number,
  game: CombatGame
): number => {
  if (attack <= 0) {
    return 0;
  }

  const strikes = (unit: Unit, other: Unit): number => {
      const [sure, chance] = firstStrikes(unit, other, game);

      return sure + chance / 2;
    },
    attackerSide: Side = sideOf(attacker, attack, strikes(attacker, defender)),
    defenderSide: Side = sideOf(defender, defence, strikes(defender, attacker)),
    { attackerDamage, defenderDamage, defenderOdds } = termsOf(
      attackerSide,
      defenderSide
    ),
    chance = 1 - defenderOdds / defines.COMBAT_DIE_SIDES,
    // A round struck first in is one that can be won and not lost, which comes to so many hits fewer for the other side.
    free = attackerSide.firstStrikes - defenderSide.firstStrikes,
    hits = (hitPoints: number, damage: number, struck: number): number =>
      Math.max(1, Math.ceil(hitPoints / damage) - struck),
    odds = winningAbout(
      chance,
      hits(defenderSide.hitPoints, defenderDamage, Math.max(0, free) * chance),
      hits(
        attackerSide.hitPoints,
        attackerDamage,
        Math.max(0, -free) * (1 - chance)
      )
    );

  return odds + (1 - odds) * (withdrawal(attacker, game) / 100);
};

/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
export const chanceAgainst = (unit: Unit, others: Unit[], game: Game): number =>
  Math.min(
    1,
    ...others.map((other) => {
      const [attack, defence] = strength(unit, other, game.rules);

      return oddsOf(unit, other, attack.value(), defence.value(), game);
    })
  );

export default oddsOf;
