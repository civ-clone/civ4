import { Attack, Defence, HitPoints } from '@civ-clone/core-unit/Yields';
import {
  fight,
  firstStrikes,
  sideOf,
  termsOf,
  withdrawal,
} from '../../lib/battle';
import { CombatGame } from '../../lib/modifiers';
import CombatResolver from '@civ-clone/core-unit/Rules/CombatResolver';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { RetreatResult } from '@civ-clone/base-unit-action-attack/Attack';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { defines } from '../../../tables/defines';
import { isBarbarianUnit } from '../../lib/barbarians';
import { levelOf } from '../../../difficulty/level';
import { strikeAround } from '../../lib/strikeAround';
import { unitEntry } from '../../unitTable';
import { winsOverBarbarians } from '../../lib/winsOverBarbarians';

/** The most often barbarians win a round against a player who hasn't yet won the battles the level makes easy. */
const EASY_ODDS = 0.1;

/** Battles fought a round at a time, each unit with a hundred hit points. */
export const getRules = (
  game: CombatGame & Pick<Game, 'interactions' | 'rules' | 'units'>
): (CombatResolver | UnitYield)[] => {
  // How often the defender wins a round, where one side is barbarians and the other is still to be let off lightly.
  const letOff = (attacker: Unit, defender: Unit, odds: number): number => {
    const sheltered = (unit: Unit, other: Unit): boolean =>
        isBarbarianUnit(other) &&
        !isBarbarianUnit(unit) &&
        winsOverBarbarians(unit.player(), game) <
          (levelOf(unit.player(), game.difficulty, game.clients)
            .freeWinsVsBarbs ?? 0),
      most = defines.COMBAT_DIE_SIDES * EASY_ODDS;

    // There's no luck to be had with no strength at all.
    if (odds <= 0 || odds >= defines.COMBAT_DIE_SIDES) {
      return odds;
    }

    return sheltered(attacker, defender)
      ? Math.min(odds, most)
      : sheltered(defender, attacker)
      ? Math.max(odds, defines.COMBAT_DIE_SIDES - most)
      : odds;
  };

  return [
    new UnitYield(
      'civ4-unit:unit/yield/hit-points',
      new Criterion(
        (unit: Unit, unitYield: Yield): boolean =>
          unitYield instanceof HitPoints
      ),
      new Effect((unit: Unit, unitYield: Yield): void =>
        unitYield.set(defines.MAX_HIT_POINTS)
      )
    ),

    new CombatResolver(
      'civ4-unit:unit/combat-resolver/rounds',
      new Effect(
        // The moves an attacker has left make no difference to how it fights.
        (
          attacker: Unit,
          defender: Unit,
          attack: Attack,
          defence: Defence,
          power: number,
          random: () => number
        ): RetreatResult & { attack: number; defence: number } => {
          const strikes = (unit: Unit, other: Unit): number => {
              const [sure, chance] = firstStrikes(unit, other, game);

              return sure + Math.floor(random() * (chance + 1));
            },
            sides = [
              sideOf(attacker, attack.value(), strikes(attacker, defender)),
              sideOf(defender, defence.value(), strikes(defender, attacker)),
            ] as const,
            terms = termsOf(...sides),
            outcome = fight(...sides, random, {
              limit: unitEntry(attacker)?.combatLimit,
              terms: {
                ...terms,
                defenderOdds: letOff(attacker, defender, terms.defenderOdds),
              },
              withdrawal: withdrawal(attacker, game),
            }),
            attackerWon = outcome.ended === 'attacker';

          strikeAround(attacker, defender, outcome, random, game);

          return {
            winner: attackerWon ? attacker : defender,
            loser: attackerWon ? defender : attacker,
            attackerDamage: outcome.attackerLost,
            defenderDamage: outcome.defenderLost,
            attack: attack.value(),
            defence: defence.value(),
            ...(outcome.ended === 'withdrew' || outcome.ended === 'limit'
              ? { retreat: attacker.tile() }
              : {}),
          };
        }
      )
    ),
  ];
};

export default getRules;
