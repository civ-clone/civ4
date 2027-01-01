import { KnownResource, resourceTable } from '../../resources/resourceTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { networkOf } from './network';
import { workingIn } from '../../buildings/lib/buildings';

/** Every resource `city` has the use of, by its key. A National Park does without Coal. */
export const resourcesOf = (city: City, game: Game): Set<string> => {
  const { resources } = networkOf(game).groupOf(city),
    refused = workingIn(city, game).map(({ entry }) => entry.noBonus);

  return new Set(
    resourceTable
      .filter(
        ({ entry, resource }: KnownResource) =>
          (resources.get(resource) ?? 0) > 0 && !refused.includes(entry.key)
      )
      .map(({ entry }) => entry.key)
  );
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
