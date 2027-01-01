import {
  experienceCapRules,
  squaredLevelThreshold,
} from '@civ-clone/base-unit-experience/numbers';
import {
  experienceDependencies,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import { isAnimal, isBarbarianUnit } from '../../unit/lib/barbarians';
import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import ExperienceModifier from '@civ-clone/base-unit-experience/Rules/ExperienceModifier';
import { Game } from '@civ-clone/core-game';
import LevelThreshold from '@civ-clone/base-unit-experience/Rules/LevelThreshold';
import Retreated from '@civ-clone/base-unit-action-attack/Rules/Retreated';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { defines } from '../../tables/defines';
import { promoted } from '../../unit/lib/modifiers';
import { traitTotal } from '../../civilizations/lib/traits';
import { unitEntry } from '../../unit/unitTable';

const {
  ANIMAL_MAX_XP_VALUE,
  BARBARIAN_MAX_XP_VALUE,
  EXPERIENCE_FROM_WITHDRAWL,
  MAX_EXPERIENCE_PER_COMBAT,
  MIN_EXPERIENCE_PER_COMBAT,
} = defines;

/** What beating `loser` teaches, by the strengths the two fought at: more the stronger it was. */
export const battleExperience = (
  loser: Unit,
  loserAttacked: boolean,
  loserStrength: number,
  winnerStrength: number
): number => {
  const entry = unitEntry(loser),
    // What whoever it attacks learns from it, or whoever attacks it.
    worth = (loserAttacked ? entry?.xpValueDefense : entry?.xpValueAttack) ?? 0;

  return Math.min(
    MAX_EXPERIENCE_PER_COMBAT,
    Math.max(
      MIN_EXPERIENCE_PER_COMBAT,
      Math.floor((worth * loserStrength) / (winnerStrength || 1))
    )
  );
};

/**
 * What units learn from fighting, and how much of it each level takes. Beasts have little to teach, and barbarians not
 *  much more: a unit that knows that much learns nothing from them.
 */
export const getRules = (
  game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>
): Rule<any[], any>[] => [
  new BattleFought(
    'civ4-promotions:unit/battle-fought/experience',
    new Criterion((winner: Unit): boolean => !winner.destroyed()),
    new Effect(
      (
        winner: Unit,
        loser: Unit,
        action: UnitAction,
        attack: number,
        defence: number
      ): void => {
        const attacked = action.unit() === loser;

        gainExperience(
          winner,
          attacked
            ? battleExperience(loser, true, attack, defence)
            : battleExperience(loser, false, defence, attack),
          'battle',
          experienceDependencies(game),
          { other: loser }
        );
      }
    )
  ),
  new Retreated(
    'civ4-promotions:unit/retreated/experience',
    new Effect((unit: Unit, from: Unit): void => {
      gainExperience(
        unit,
        EXPERIENCE_FROM_WITHDRAWL,
        'battle',
        experienceDependencies(game),
        { other: from }
      );
    })
  ),
  new ExperienceModifier(
    'civ4-promotions:unit/experience-modifier/promotions',
    new Effect((unit: Unit): number =>
      promoted(unit, 'experiencePercent', game)
    )
  ),
  ...experienceCapRules({
    id: 'civ4-promotions:unit/experience-cap/animals',
    cap: ANIMAL_MAX_XP_VALUE,
    appliesTo: (unit: Unit, other: Unit): boolean => isAnimal(other),
  }),
  ...experienceCapRules({
    id: 'civ4-promotions:unit/experience-cap/barbarians',
    cap: BARBARIAN_MAX_XP_VALUE,
    appliesTo: (unit: Unit, other: Unit): boolean => isBarbarianUnit(other),
  }),
  // Sooner for a Charismatic leader's, in whole points.
  new LevelThreshold(
    'civ4-promotions:unit/level-threshold',
    new Effect((unit: Unit, level: number): number => {
      const needed = squaredLevelThreshold(level),
        modifier = traitTotal(
          unit.player(),
          ({ levelExperienceModifier }) => levelExperienceModifier
        );

      return modifier === 0
        ? needed
        : needed + Math.floor((needed * modifier + 99) / 100);
    })
  ),
];

export default getRules;
