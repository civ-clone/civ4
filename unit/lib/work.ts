import { peacefulHolder } from './territory';
import { BuildEntry } from '../../tables/builds';
import { civicTotal } from '../../civics/lib/civics';
import { workingFor } from '../../buildings/lib/buildings';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceTable } from '../../science/advanceTable';
import { growingOn } from '../../improvements/lib/canHave';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { levelNumbers } from '../../difficulty/level';
import { featureEntry, terrainEntry } from '../../world/terrainTable';
import { unitEntry } from '../unitTable';

/** All there is to do to have `build` done on `tile`: clearing what it takes the place of too. */
export const jobWork = (
  build: BuildEntry,
  tile: Tile,
  game: Pick<Game, 'terrainFeatures'>
): number => {
  const growing = growingOn(game, tile)?.key;

  return Math.floor(
    (((build.time ?? 0) +
      (build.featureStructs?.find(({ featureType }) => featureType === growing)
        ?.time ?? 0)) *
      (100 + (terrainEntry(tile.terrain())?.buildModifier ?? 0))) /
      100
  );
};

/** Whether `unit` may clear `feature` from `tile`: it's there, and isn't somebody's that we're at peace with. */
export const mayClear = (
  unit: Unit,
  tile: Tile,
  feature: string,
  game: Pick<Game, 'interactions' | 'terrainFeatures'>
): boolean =>
  game.terrainFeatures
    .getByTerrain(tile.terrain())
    .some((growing) => featureEntry(growing)?.key === feature) &&
  peacefulHolder(unit, tile, game) === null;

const quickening = advanceTable.filter(
  ({ entry }) => entry.workerSpeedModifier !== undefined
);

/** How much of a job `unit` does in a turn. */
export const workRateOf = (
  unit: Unit,
  game: Pick<
    Game,
    | 'cities'
    | 'cityImprovements'
    | 'clients'
    | 'difficulty'
    | 'extension'
    | 'playerResearch'
  >
): number => {
  const player = unit.player(),
    research = game.playerResearch.getByPlayer(player),
    percent = (rate: number, more: number): number =>
      Math.floor((rate * (100 + more)) / 100),
    rate = percent(
      unitEntry(unit)?.workRate ?? 0,
      quickening
        .filter(({ advance }) => research.completed(advance))
        .reduce((total, { entry }) => total + entry.workerSpeedModifier!, 0) +
        workingFor(player, game).reduce(
          (total, { entry }) => total + (entry.workerSpeedModifier ?? 0),
          0
        ) +
        civicTotal(
          player,
          ({ workerSpeedModifier }) => workerSpeedModifier,
          game
        )
    );

  return isHuman(player, game.clients) || isBarbarian(player)
    ? rate
    : percent(rate, levelNumbers(game.difficulty).aiWorkRateModifier ?? 0);
};
