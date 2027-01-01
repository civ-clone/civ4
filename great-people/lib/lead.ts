import {
  canGainExperience,
  experienceDependencies,
  experienceOf,
  gainExperience,
} from '@civ-clone/base-unit-experience/experience';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { halfMend } from '../../promotions/Rules/taken';
import {
  promotionEntriesOf,
  promotionOf,
  promotionTable,
} from '../../promotions/promotionTable';
import { unitEntry } from '../../unit/unitTable';

type LeadGame = Pick<
  Game,
  'engine' | 'extension' | 'rules' | 'unitImprovements' | 'units'
>;

/** Those with `general` who learn from them: any of its player's who can take a promotion. */
const pupilsOf = (general: Unit, game: LeadGame): Unit[] =>
  game.units
    .getByTile(general.tile())
    .filter(
      (unit) =>
        unit !== general &&
        !unit.destroyed() &&
        unit.player() === general.player() &&
        canGainExperience(unit, experienceDependencies(game))
    );

/** Those with `general` whom they could lead, the strongest first: each has only one to lead them, ever. */
export const ledBy = (general: Unit, game: LeadGame): Unit[] => {
  const key = unitEntry(general)?.leaderPromotion,
    promotion = promotionTable.find(({ entry }) => entry.key === key)?.entry,
    worth = (unit: Unit): number => unitEntry(unit)?.combat ?? 0,
    learnt = (unit: Unit): number =>
      experienceOf(unit, experienceDependencies(game));

  return promotion === undefined
    ? []
    : pupilsOf(general, game)
        .filter(
          (unit) =>
            promotion.unitCombats[unitEntry(unit)?.combatType ?? ''] &&
            !promotionEntriesOf(unit, game).some((each) => each.key === key)
        )
        .sort((a, b) => worth(b) - worth(a) || learnt(b) - learnt(a));
};

/** `general` leads `unit` from now on, and is no longer anybody of their own. Everybody with them learns from them. */
export const lead = (general: Unit, unit: Unit, game: LeadGame): boolean => {
  if (general.destroyed() || !ledBy(general, game).includes(unit)) {
    return false;
  }

  const { leaderExperience = 0, leaderPromotion } = unitEntry(general)!,
    pupils = pupilsOf(general, game),
    each = Math.floor(leaderExperience / pupils.length),
    over = leaderExperience % pupils.length;

  grantPromotion(unit, promotionOf(leaderPromotion!), 'event', {
    ruleRegistry: game.rules,
    unitImprovementRegistry: game.unitImprovements,
  });
  halfMend(unit);
  pupils.forEach((pupil, index) =>
    gainExperience(
      pupil,
      each + (index < over ? 1 : 0),
      'event',
      experienceDependencies(game),
      { modified: false }
    )
  );
  general.destroy();
  game.engine.emit('great-people:led', general.player(), unit);

  return true;
};
