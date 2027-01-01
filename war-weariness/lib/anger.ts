import { areEnemies } from '../../diplomacy/lib/enemies';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { civicTotal } from '../../civics/lib/civics';
import { defines } from '../../tables/defines';
import { eraIndex } from '../../science/lib/era';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isHuman } from '@civ-clone/base-difficulty/lib/isHuman';
import { levelNumbers } from '../../difficulty/level';
import { warWeariness } from '../WarWeariness';
import { workingFor, workingIn } from '../../buildings/lib/buildings';
import { worldSizeOf } from '../../world/lib/worldSize';

const changed = (amount: number, percent: number): number =>
  Math.floor((amount * Math.max(0, 100 + percent)) / 100);

/** How many of `player`'s people, in thousandths of them, their wars make unhappy, before what calms a city. */
export const wearyOf = (player: Player, game: Game): number => {
  const wars = game
    .extension(warWeariness)
    .getByPlayer(player)
    .filter(
      (war) => war.points() > 0 && areEnemies(player, war.rival(), game)
    );

  if (wars.length === 0 || isBarbarian(player)) {
    return 0;
  }

  const tired = changed(
    wars.reduce(
      (total, war) =>
        total +
        Math.floor(
          changed(
            war.points(),
            // What a rival has built to make a war with them the harder to bear.
            workingFor(war.rival(), game).reduce(
              (sum, { entry }) => sum + (entry.enemyWarWearinessModifier ?? 0),
              0
            )
          ) / 100
        ),
      0
    ) * defines.BASE_WAR_WEARINESS_MULTIPLIER,
    worldSizeOf(game.landMasses).warWearinessModifier
  );

  if (isHuman(player, game.clients)) {
    return tired;
  }

  const { aiPerEraModifier, aiWarWearinessPercent } = levelNumbers(
    game.difficulty
  );

  return changed(
    Math.floor((tired * aiWarWearinessPercent) / 100),
    (aiPerEraModifier ?? 0) * eraIndex(game.playerResearch.getByPlayer(player))
  );
};

/** How many of `city`'s people, in thousandths of them, are tired of war. */
export const warAnger = (city: City, game: Game): number => {
  const player = city.player(),
    tired = wearyOf(player, game);

  return tired === 0
    ? 0
    : changed(
        tired,
        civicTotal(
          player,
          ({ warWearinessModifier }) => warWearinessModifier,
          game
        ) +
          workingIn(city, game).reduce(
            (total, { entry }) => total + (entry.warWearinessModifier ?? 0),
            0
          ) +
          workingFor(player, game).reduce(
            (total, { entry }) =>
              total + (entry.globalWarWearinessModifier ?? 0),
            0
          )
      );
};

export default warAnger;
