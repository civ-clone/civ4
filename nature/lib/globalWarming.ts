import { Desert } from '../../world/Terrains';
import { Fallout } from '../../world/TerrainFeatures';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { currentWorld } from '../../world/lib/currentWorld';
import { defines } from '../../tables/defines';
import { featureEntry, terrainEntry } from '../../world/terrainTable';
import {
  globalWarmingState,
  setGlobalWarmingState,
} from '@civ-clone/base-global-warming/lib/state';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isRiverSide } from '../../world/lib/onTile';
import { layBare } from '../../improvements/lib/layBare';
import { putToWork } from '../../culture/lib/putToWork';
import { resourceOn } from '../../resources/lib/resourceOn';
import { workingIn } from '../../buildings/lib/buildings';

type Yields = { food?: number; production?: number; commerce?: number };

const {
  GLOBAL_WARMING_FOREST,
  GLOBAL_WARMING_NUKE_WEIGHT,
  GLOBAL_WARMING_PROB,
  GLOBAL_WARMING_UNHEALTH_WEIGHT,
} = defines;

/** What a tile of nothing but its ground has to make for it to have any further to go. */
const WORTH_LOSING = 1;

const sum = ({ commerce = 0, food = 0, production = 0 }: Yields = {}): number =>
  commerce + food + production;

/** How many nuclear explosions there have been. Kept as the level of warming, which is saved, and never comes down here. */
export const explosions = ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>): number =>
  globalWarmingState(pendingEffects).level;

/** There has been one more. */
export const countExplosion = ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>): void => {
  const state = globalWarmingState(pendingEffects);

  setGlobalWarmingState({ ...state, level: state.level + 1 }, pendingEffects);
};

/** How ill the buildings of everybody's cities make their people, all told. */
const illness = (game: Game): number =>
  game.cities.entries().reduce((total, city) => {
    const working = workingIn(city, game);

    return working.some(({ entry }) => entry.buildingOnlyHealthy)
      ? total
      : working.reduce(
          (sum, { entry }) => sum + Math.max(0, -(entry.health ?? 0)),
          total
        );
  }, 0);

/** How often the world may warm in a turn: by what its cities do to it, for its size, and by every nuclear explosion. */
export const timesWarmed = (tiles: number, game: Game): number =>
  Math.floor((illness(game) * GLOBAL_WARMING_UNHEALTH_WEIGHT) / tiles) +
  Math.floor((explosions(game) * GLOBAL_WARMING_NUKE_WEIGHT) / 100);

/** How likely each of them is to come to anything, in percent: the less, the more of `land` has woods on it. */
export const chanceOfWarming = (land: Tile[], game: Game): number => {
  const wooded = land.filter((tile) =>
    game.terrainFeatures
      .getByTerrain(tile.terrain())
      .some((feature) => (featureEntry(feature)?.growth ?? 0) > 0)
  ).length;

  return (
    GLOBAL_WARMING_PROB -
    Math.floor((wooded * GLOBAL_WARMING_FOREST) / Math.max(1, land.length))
  );
};

/** What `tile` makes with nobody at work on it, but for what grows there. */
const madeBy = (tile: Tile, game: Game): number => {
  const entry = terrainEntry(tile.terrain());

  return (
    sum(entry?.yields) +
    (isRiverSide(tile, game.terrainFeatures)
      ? sum(entry?.riverYieldChange)
      : 0) +
    sum(resourceOn(tile, game.terrainFeatures)?.entry.yieldChanges)
  );
};

/** `tile` loses what grows on it, or else turns to desert, and what was made of it goes. Says whether it had any to lose. */
export const warmTile = (tile: Tile, game: Game): boolean => {
  const grown = game.terrainFeatures
    .getByTerrain(tile.terrain())
    .filter((feature) => featureEntry(feature) !== null);

  if (grown.some((feature) => feature instanceof Fallout)) {
    return false;
  }

  if (grown.length > 0) {
    layBare(tile, game);

    return true;
  }

  if (tile.terrain() instanceof Desert || madeBy(tile, game) <= WORTH_LOSING) {
    return false;
  }

  layBare(tile, game);
  tile.setTerrain(new Desert(game.rules));

  return true;
};

/** A turn's warming of the world, which those whose land it is are told of. */
export const warm = (game: Game): void => {
  const tiles = currentWorld(game.landMasses)?.entries() ?? [],
    times = tiles.length === 0 ? 0 : timesWarmed(tiles.length, game);

  if (times === 0) {
    return;
  }

  const land = tiles.filter((tile) => tile.isLand()),
    chance = chanceOfWarming(land, game),
    open = land.filter((tile) => game.cities.getByTile(tile) === null);

  for (let time = 0; time < times && open.length > 0; time++) {
    if (Math.floor(game.rng() * 100) >= chance) {
      continue;
    }

    const tile = open[Math.floor(game.rng() * open.length)];

    if (warmTile(tile, game)) {
      const farmers = game.workedTiles.getByTile(tile)?.city();

      if (farmers !== undefined) {
        putToWork(farmers, game);
      }

      game.engine.emit('tile:warmed', tile, holderOf(tile));
    }
  }
};

export default warm;
