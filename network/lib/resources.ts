import { KnownResource, resourceTable } from '../../resources/resourceTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { TradeGroup } from '@civ-clone/base-trade-network/TradeRoutes';
import Tile from '@civ-clone/core-world/Tile';
import { corporationsIn, isLetIn } from '../../corporations/lib/corporations';
import { networkOf } from './network';
import { workingIn } from '../../buildings/lib/buildings';

const byKey = new Map(resourceTable.map((known) => [known.entry.key, known]));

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

/** What `city` does without, whatever it's given: a National Park takes no Coal. */
const refusedIn = (city: City, game: Game): (string | undefined)[] =>
  workingIn(city, game).map(({ entry }) => entry.noBonus);

/** How many of each resource `city` is brought, by its key. */
const broughtTo = (city: City, game: Game): ((key: string) => number) => {
  const { resources } = networkOf(game).groupOf(city),
    refused = refusedIn(city, game);

  return (key) =>
    refused.includes(key) ? 0 : resources.get(byKey.get(key)!.resource) ?? 0;
};

/**
 * What the corporations in `city` make there out of what it's brought, by its key: as much of it as they've to make it of.
 *  Only once its player can trade in it, and while it's of use. None makes anything out of what another has made.
 */
const makesIn = (city: City, game: Game): Map<string, number> => {
  const made = new Map<string, number>();

  corporationsIn(city, game).forEach((corporation): void => {
    const { bonusProduced, prereqBonuses } = corporation;

    if (
      bonusProduced === undefined ||
      !isLetIn(city.player(), corporation, game)
    ) {
      return;
    }

    const { obsoleteWith, tradedWith } = byKey.get(bonusProduced)!,
      research = game.playerResearch.getByPlayer(city.player()),
      amountOf = broughtTo(city, game);

    if (
      (tradedWith !== null && !research.completed(tradedWith)) ||
      (obsoleteWith !== null && research.completed(obsoleteWith))
    ) {
      return;
    }

    made.set(
      bonusProduced,
      prereqBonuses.reduce(
        (total, key) => total + amountOf(key),
        made.get(bonusProduced) ?? 0
      )
    );
  });

  return made;
};

/** How many of a resource `city` has the use of, by its key: what it's brought, and what its corporations make. */
export const amountsIn = (
  city: City,
  game: Game
): ((key: string) => number) => {
  const brought = broughtTo(city, game),
    made = makesIn(city, game),
    refused = refusedIn(city, game);

  return (key) =>
    brought(key) + (refused.includes(key) ? 0 : made.get(key) ?? 0);
};

/** Every resource `city` has the use of, by its key. */
export const resourcesOf = (city: City, game: Game): Set<string> => {
  const { resources } = networkOf(game).groupOf(city),
    refused = refusedIn(city, game);

  return new Set(
    [
      ...inGroup(resources),
      ...[...makesIn(city, game)]
        .filter(([, amount]) => amount > 0)
        .map(([key]) => key),
    ].filter((key) => !refused.includes(key))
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
