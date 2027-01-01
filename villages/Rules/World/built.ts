import Built from '@civ-clone/core-world/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { growingOn } from '../../../improvements/lib/canHave';
import { improvements } from '../../../tables/improvements';
import { isPeak } from '../../../world/lib/onTile';
import { noHutWithin } from '@civ-clone/base-goody-hut/lib/placement';
import { resourceOn } from '../../../resources/lib/resourceOn';
import { terrainEntry } from '../../../world/terrainTable';

const village = improvements.find(({ goody }) => goody)!,
  LAND_PER_VILLAGE = village.tilesPerGoody!,
  BETWEEN_VILLAGES = village.goodyRange!;

/** `tiles` in an order of chance. */
const shuffled = (tiles: Tile[], rng: () => number): Tile[] =>
  tiles
    .map((tile): [Tile, number] => [tile, rng()])
    .sort(([, one], [, other]) => one - other)
    .map(([tile]) => tile);

/** Each land has as many villages as its size calls for, where there's room for them: not by a resource, or each other. */
export const getRules = (
  game: Pick<
    Game,
    'goodyHuts' | 'landMasses' | 'rng' | 'rules' | 'terrainFeatures'
  >
): (Built | Distribution)[] => [
  new Distribution(
    'civ4-villages:goody-hut/distribution/ground',
    new Criterion((tile: Tile): boolean => {
      const growing = growingOn(game, tile),
        ground = terrainEntry(tile.terrain())?.key ?? '';

      return (
        tile.isLand() &&
        !isPeak(tile) &&
        !growing?.impassable &&
        !growing?.noImprovement &&
        (village.terrainMakesValids?.[ground] === 1 ||
          village.featureMakesValids?.[growing?.key ?? ''] === 1) &&
        resourceOn(tile, game.terrainFeatures) === null
      );
    })
  ),
  new Distribution(
    'civ4-villages:goody-hut/distribution/apart',
    new Criterion(noHutWithin(BETWEEN_VILLAGES, game.goodyHuts))
  ),
  new Built(
    'civ4-villages:world/built/villages',
    new Effect((world: World): void => {
      const rules = game.rules.get(Distribution);

      world.landMasses().forEach((mass): void => {
        const tiles = mass.tiles();
        let left = Math.floor(
          (tiles.length + LAND_PER_VILLAGE / 2) / LAND_PER_VILLAGE
        );

        shuffled(tiles, game.rng).forEach((tile): void => {
          if (left > 0 && rules.every((rule) => rule.validate(tile))) {
            game.goodyHuts.register(new GoodyHut(tile, game.rules));
            left--;
          }
        });
      });
    })
  ),
];

export default getRules;
