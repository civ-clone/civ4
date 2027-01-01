import { KnownResource, resourceTable } from '../../resources/resourceTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { TradeGroup } from '@civ-clone/base-trade-network/TradeRoutes';
import Tile from '@civ-clone/core-world/Tile';
import { networkOf } from './network';
import { workingIn } from '../../buildings/lib/buildings';

// What each of the network's groups has, which it makes anew whenever that changes.
const keysOf = new WeakMap<ReadonlyMap<unknown, number>, string[]>();

const inGroup = (resources: TradeGroup['resources']): string[] => {
  const known =
    keysOf.get(resources) ??
    resourceTable
      .filter(
        ({ resource }: KnownResource) => (resources.get(resource) ?? 0) > 0
      )
      .map(({ entry }) => entry.key);

  keysOf.set(resources, known);

  return known;
};

/** Every resource `city` has the use of, by its key. A National Park does without Coal. */
export const resourcesOf = (city: City, game: Game): Set<string> => {
  const { resources } = networkOf(game).groupOf(city),
    refused = workingIn(city, game).map(({ entry }) => entry.noBonus);

  return new Set(inGroup(resources).filter((key) => !refused.includes(key)));
};

/** Whether `player` has `key` beside `tile`, or on it, to build a route there with. */
export const isInReach = (
  key: string,
  tile: Tile,
  player: Player,
  game: Game
): boolean => {
  const { resource } = resourceTable.find(({ entry }) => entry.key === key)!;

  return tile
    .getNeighbours()
    .some(
      (beside) =>
        (networkOf(game).groupAt(player, beside)?.resources.get(resource) ??
          0) > 0
    );
};

export default resourcesOf;
