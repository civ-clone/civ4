import { areEnemies } from '../../diplomacy/lib/enemies';
import { advances } from '../../tables/advances';
import { buildingsIn, workingIn } from '../../buildings/lib/buildings';
import { isCityTo } from '../../improvements/lib/fort';
import { isOnRiver, isPeak } from '../../world/lib/onTile';
import {
  knownImprovement,
  knownRoute,
} from '../../improvements/improvementTable';
import { KnownResource, resourceTable } from '../../resources/resourceTable';
import { TradeNetwork } from '@civ-clone/base-trade-network/TradeNetwork';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Resource } from '@civ-clone/base-trade-network/TradeRoutes';
import Tile from '@civ-clone/core-world/Tile';
import { advanceOf } from '../../science/advanceTable';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { featureEntry, terrainEntry } from '../../world/terrainTable';
import { resourceKnownTo } from '../../resources/lib/resourceOn';
import { riverJoins } from '../../world/lib/riverJoins';
import { worldSizeOf } from '../../world/lib/worldSize';

const networks = new WeakMap<Game, TradeNetwork>(),
  sailing = advances.filter(({ terrainTrades }) => terrainTrades !== undefined),
  rafting = advances.filter(({ riverTrade }) => riverTrade);

/** The resources a building brings its city, such as a studio's hits, and how many of each. */
const madeIn = (city: City, game: Game): Resource[] =>
  workingIn(city, game).flatMap(({ entry }) =>
    entry.freeBonus === undefined
      ? []
      : Array(
          // As many as the world's size says.
          entry.numFreeBonuses === -1
            ? worldSizeOf(game.landMasses).numFreeBuildingBonuses
            : entry.numFreeBonuses ?? 1
        ).fill(
          resourceTable.find((known) => known.entry.key === entry.freeBonus)!
            .resource
        )
  );

/** Civilization IV's roads, rivers and seas, for the trade network. */
const makeNetwork = (game: Game): TradeNetwork => {
  const knows = (player: Player, key: string): boolean =>
      game.playerResearch.getByPlayer(player).completed(advanceOf(key)),
    hasRoute = (tile: Tile): boolean =>
      game.tileImprovements
        .getByTile(tile)
        .some((improvement) => knownRoute(improvement) !== null),
    // Nothing gets through ice.
    isIced = (tile: Tile): boolean =>
      game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => featureEntry(feature)?.impassable),
    // What carries `player`'s trade on a tile besides its road: open water they can trade over or that's theirs, and
    //  rivers, once they can trade along them or where they're theirs.
    waysOf = (player: Player) => {
      const terrains = new Set(
          sailing
            .filter(({ key }) => knows(player, key))
            .flatMap(({ terrainTrades }) => Object.keys(terrainTrades!))
        ),
        onRivers = rafting.some(({ key }) => knows(player, key)),
        isOurs = (tile: Tile): boolean => holderOf(tile) === player;

      return {
        open: (tile: Tile): boolean =>
          terrains.has(terrainEntry(tile.terrain())?.key ?? '') ||
          (tile.isWater() && isOurs(tile)),
        river: (tile: Tile): boolean =>
          (onRivers || isOurs(tile)) && isOnRiver(tile, game.terrainFeatures),
      };
    };

  return new TradeNetwork(
    {
      cityImprovementRegistry: game.cityImprovements,
      cityRegistry: game.cities,
      interactionRegistry: game.interactions,
      playerResearchRegistry: game.playerResearch,
      tileImprovementRegistry: game.tileImprovements,
      turn: game.turn,
    },
    {
      capital: (_, cities) =>
        cities.find((city) =>
          buildingsIn(city, game).some(({ entry }) => entry.capital)
        ) ?? null,
      // Nobody trades through the land of those they are at war with, or where they've never been.
      carriesTrade: (player) => {
        const { open, river } = waysOf(player),
          seen = game.playerWorlds.getByPlayer(player);

        return (tile) => {
          const holder = holderOf(tile),
            onRiver = river(tile);

          return (
            (holder === null
              ? seen.includes(tile)
              : holder === player || !areEnemies(player, holder, game)) &&
            !isIced(tile) &&
            (onRiver || (!isPeak(tile) && (hasRoute(tile) || open(tile))))
          );
        };
      },
      // Roads meet only roads, and rivers and the sea only each other, but for a city or a Fort, which is a port too.
      joins: (player) => {
        const { open, river } = waysOf(player);

        return (from, to) => {
          const [fromOpen, toOpen] = [from, to].map(open);

          return (
            (hasRoute(from) && hasRoute(to)) ||
            (toOpen && (fromOpen || isCityTo(from, player, game))) ||
            (fromOpen && isCityTo(to, player, game)) ||
            ((fromOpen || river(from)) &&
              (toOpen || river(to)) &&
              riverJoins(from, to, game.terrainFeatures))
          );
        };
      },
      ports: () => [],
      sails: () => () => false,
      // What they know of and can trade, on land of theirs where a city or what's built there has the use of it.
      supplies: (player) => (tile) => {
        const city = game.cities.getByTile(tile),
          made = city?.player() === player ? madeIn(city, game) : [],
          known =
            holderOf(tile) === player || city?.player() === player
              ? resourceKnownTo(tile, player, game)
              : null;

        return known !== null &&
          isOfUse(known, player, game) &&
          (isCityTo(tile, player, game) ||
            game.tileImprovements
              .getByTile(tile)
              .some((improvement) =>
                knownImprovement(improvement)?.entry.bonusTypeStructs?.some(
                  ({ bonusTrade, bonusType }) =>
                    bonusTrade && bonusType === known.entry.key
                )
              ))
          ? [...made, known.resource]
          : made;
      },
    }
  );
};

/** Whether `player` has what it takes to trade a resource, and hasn't got past it. */
const isOfUse = (
  { obsoleteWith, tradedWith }: KnownResource,
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean => {
  const research = playerResearch.getByPlayer(player);

  return (
    (tradedWith === null || research.completed(tradedWith)) &&
    (obsoleteWith === null || !research.completed(obsoleteWith))
  );
};

/** `game`'s trade network: one for all the rules that ask. */
export const networkOf = (game: Game): TradeNetwork => {
  const network = networks.get(game) ?? makeNetwork(game);

  networks.set(game, network);

  return network;
};

export default networkOf;
