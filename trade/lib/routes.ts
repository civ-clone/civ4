import LandMass from '@civ-clone/core-world/LandMass';
import { civicTotal, civicsOf, hasCivic } from '../../civics/lib/civics';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Player from '@civ-clone/core-player/Player';
import { advanceTable } from '../../science/advanceTable';
import { apart } from '../../world/lib/apart';
import { defines } from '../../tables/defines';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { hasMet } from '../../diplomacy/lib/hasMet';
import { isTradeFree, routesForAll } from '../../councils/lib/inForce';
import { haveOpenBorders } from '../../diplomacy/lib/borders';
import { isByWater } from '../../world/lib/isByWater';
import { networkOf } from '../../network/lib/network';
import { warsBetween } from './warsBetween';
import { workingFor, workingIn } from '../../buildings/lib/buildings';
import { worldSizeOf } from '../../world/lib/worldSize';

/** A city that another trades with, and the commerce that brings a turn. */
export type TradeLink = { city: City; commerce: number };

const opensTrade = advanceTable.filter(
  ({ entry }) => entry.tradeRoutes !== undefined
);

const sizeOf = (city: City, { cityGrowth }: Pick<Game, 'cityGrowth'>): number =>
  cityGrowth.getByCity(city).size();

const modifiersOf = (
  city: City,
  kind: 'foreignTradeRouteModifier' | 'tradeRouteModifier',
  game: Game
): number =>
  workingIn(city, game).reduce(
    (total, { entry }) => total + (entry[kind] ?? 0),
    0
  );

/** How many cities `city` can trade with at a time. */
export const routesIn = (city: City, game: Game): number => {
  const player = city.player(),
    research = game.playerResearch.getByPlayer(player);

  return Math.min(
    defines.MAX_TRADE_ROUTES,
    opensTrade
      .filter(({ advance }) => research.completed(advance))
      .reduce(
        (total, { entry }) => total + entry.tradeRoutes!,
        defines.INITIAL_TRADE_ROUTES
      ) +
      routesForAll(game) +
      civicTotal(player, ({ tradeRoutes }) => tradeRoutes, game) +
      workingIn(city, game).reduce(
        (total, { entry }) => total + (entry.tradeRoutes ?? 0),
        0
      ) +
      (isByWater(city.tile())
        ? workingFor(player, game).reduce(
            (total, { entry }) => total + (entry.coastalTradeRoutes ?? 0),
            0
          )
        : 0)
  );
};

/** What a city's own people, place and buildings do to all its trade, as what 100 becomes. */
const ownModifier = (city: City, game: Game): number => {
  const network = networkOf(game),
    capital = network.capitalOf(city.player());

  return (
    100 +
    modifiersOf(city, 'tradeRouteModifier', game) +
    Math.max(
      0,
      (sizeOf(city, game) + defines.OUR_POPULATION_TRADE_MODIFIER_OFFSET) *
        defines.OUR_POPULATION_TRADE_MODIFIER
    ) +
    (capital !== null &&
    network.groupAt(city.player(), city.tile())?.cities.has(capital)
      ? defines.CAPITAL_TRADE_MODIFIER
      : 0)
  );
};

/** What trade with `other` gains from how long there has been peace with them: all of it, if there has never been a war. */
const peaceModifier = (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions' | 'turn'>
): number => {
  if (warsBetween(player, other, game).length === 0) {
    return defines.FOREIGN_TRADE_MODIFIER;
  }

  // Fighting that only stopped hasn't made peace yet.
  const since = Math.max(
      ...game.interactions
        .getByPlayers(player, other)
        .filter((interaction) => interaction instanceof Peace)
        .map((peace) => peace.when()),
      -Infinity
    ),
    full = defines.FOREIGN_TRADE_FULL_CREDIT_PEACE_TURNS;

  if (since === -Infinity) {
    return 0;
  }

  return Math.floor(
    (defines.FOREIGN_TRADE_MODIFIER *
      Math.min(full, game.turn.value() - since)) /
      full
  );
};

/** A city somebody could trade with: its land, and the most its people are worth to them. */
interface Market {
  city: City;
  land: LandMass | null;
  most: number;
}

const marketOf = (city: City, game: Game): Market => ({
  city,
  land: game.landMasses.getByTile(city.tile()),
  most: sizeOf(city, game) * defines.THEIR_POPULATION_TRADE_PERCENT,
});

/** What a turn's trade with `other` brings `market`'s city, whose own modifier is `own`, with as much more as `abroad` if it's somebody else's. */
const profit = (
  { city, land }: Market,
  own: number,
  other: Market,
  abroad: number,
  {
    tradeProfitPercent,
  }: Pick<ReturnType<typeof worldSizeOf>, 'tradeProfitPercent'>
): number => {
  const base = Math.max(
    100,
    Math.floor(
      (Math.min(
        other.most,
        apart(city.tile(), other.city.tile()).distance * tradeProfitPercent
      ) *
        defines.TRADE_PROFIT_PERCENT) /
        100
    )
  );

  return Math.floor(
    (base *
      (own +
        (land !== other.land ? defines.OVERSEAS_TRADE_MODIFIER : 0) +
        abroad)) /
      10000
  );
};

/** What a turn's trade with `other` would bring `city`, whether or not it has any. */
export const tradeProfit = (city: City, other: City, game: Game): number =>
  profit(
    marketOf(city, game),
    ownModifier(city, game),
    marketOf(other, game),
    city.player() === other.player()
      ? 0
      : modifiersOf(city, 'foreignTradeRouteModifier', game) +
          peaceModifier(city.player(), other.player(), game),
    worldSizeOf(game.landMasses)
  );

/** Whether the two's cities trade: with their borders open, or whatever anybody's are where the United Nations has it so. */
const tradesWith = (player: Player, other: Player, game: Game): boolean =>
  haveOpenBorders(player, other, game) ||
  (isTradeFree(game) &&
    hasMet(player, other, game) &&
    !areEnemies(player, other, game));

const workOut = (player: Player, game: Game): Map<City, TradeLink[]> => {
  const network = networkOf(game),
    worldSize = worldSizeOf(game.landMasses),
    partners = new Map(
      game.players
        .filter(
          (other) =>
            other !== player &&
            tradesWith(player, other, game) &&
            ![player, other].some((each) =>
              hasCivic(each, ({ noForeignTrade }) => noForeignTrade, game)
            )
        )
        .map((other) => [other, peaceModifier(player, other, game)])
    ),
    // Every city they could trade with, by what it's joined to.
    markets = game.cities
      .filter(
        (city) =>
          !city.destroyed() &&
          (city.player() === player || partners.has(city.player()))
      )
      .map((city) => ({
        ...marketOf(city, game),
        group: network.groupAt(player, city.tile()),
      })),
    taken = new Set<City>();

  return new Map(
    markets
      .filter(({ city }) => city.player() === player)
      .map((market) => ({ ...market, own: ownModifier(market.city, game) }))
      // Those who make the most of it have the first choice.
      .sort((a, b) => b.own - a.own)
      .map(({ own, ...market }): [City, TradeLink[]] => {
        const { city, group } = market,
          abroad = modifiersOf(city, 'foreignTradeRouteModifier', game),
          links =
            group === null
              ? []
              : markets
                  .filter(
                    (other) =>
                      other.city !== city &&
                      other.group === group &&
                      !taken.has(other.city)
                  )
                  .map((other): TradeLink => {
                    const peace = partners.get(other.city.player());

                    return {
                      city: other.city,
                      commerce: profit(
                        market,
                        own,
                        other,
                        peace === undefined ? 0 : abroad + peace,
                        worldSize
                      ),
                    };
                  })
                  .sort((a, b) => b.commerce - a.commerce)
                  .slice(0, routesIn(city, game));

        // A city abroad trades with only one of theirs, but their own with as many as like.
        links
          .filter((link) => link.city.player() !== player)
          .forEach((link) => taken.add(link.city));

        return [city, links];
      })
  );
};

const known = new WeakMap<
  Game,
  Map<Player, [state: unknown[], routes: Map<City, TradeLink[]>]>
>();

// All that what `player`'s cities trade comes of, which is a good deal quicker to go through than to work out.
const stateOf = (player: Player, game: Game): unknown[] => [
  game.turn.value(),
  networkOf(game).groups(player),
  game.playerResearch.getByPlayer(player).complete().length,
  game.interactions.length,
  ...game.players.entries().flatMap((each) => civicsOf(each, game)),
  ...game.players
    .entries()
    .map((other) => other !== player && tradesWith(player, other, game)),
  routesForAll(game),
  ...game.cities
    .entries()
    .flatMap((city) => [
      city,
      city.destroyed(),
      city.player(),
      sizeOf(city, game),
      game.cityImprovements.getByCity(city).length,
    ]),
];

/** Who `city` trades with, the best first. Nobody chooses it: each city has the best it can get. */
export const routesOf = (city: City, game: Game): TradeLink[] => {
  const player = city.player(),
    players = known.get(game) ?? new Map(),
    state = stateOf(player, game),
    held = players.get(player);

  known.set(game, players);

  if (
    held !== undefined &&
    held[0].length === state.length &&
    state.every((part, index) => part === held[0][index])
  ) {
    return held[1].get(city) ?? [];
  }

  const routes = workOut(player, game);

  players.set(player, [state, routes]);

  return routes.get(city) ?? [];
};

export default routesOf;
