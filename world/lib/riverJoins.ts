import { River } from '../TerrainFeatures';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { featureOn } from './onTile';

type Direction = Parameters<Tile['neighbour']>[0];

// The edges of a tile a river has to be along to lead on the way to the next, and the other way about.
const along: [Direction, Direction, Direction, Direction][] = [
  ['n', 's', 'e', 'w'],
  ['e', 'w', 'n', 's'],
  ['ne', 'sw', 'n', 'e'],
  ['se', 'nw', 's', 'e'],
  ['s', 'n', 'e', 'w'],
  ['w', 'e', 'n', 's'],
  ['sw', 'ne', 's', 'w'],
  ['nw', 'se', 'n', 'w'],
];

/**
 * Whether a river leads from one tile to one beside it or at its corner: it runs along an edge of either that comes to
 *  the corner, or to either end of the edge, that they share.
 */
export const riverJoins = (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  along.some(([there, back, ...edges]) => {
    if (from.neighbour(there) !== to) {
      return false;
    }

    return [
      [from, edges],
      [to, backEdges(back)],
    ].some(([tile, wanted]) =>
      (
        featureOn(tile as Tile, River, terrainFeatureRegistry)?.edges() ?? []
      ).some((edge) => (wanted as string[]).includes(edge))
    );
  });

const backEdges = (back: Direction): string[] =>
  along.find(([there]) => there === back)!.slice(2);

export default riverJoins;
