import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import {
  Action,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { ConstructBuilding, DiscoverAdvance, LeadUnit } from '../../Actions';
import {
  GreatArtist,
  GreatEngineer,
  GreatMerchant,
} from '@civ-clone/core-great-person/Kinds';
import { advanceFor, discovered } from '../../lib/discover';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import GreatPersonHurry from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonHurry';
import GreatPersonTradeMission from '@civ-clone/base-unit-action-great-person/Rules/GreatPersonTradeMission';
import { Production } from '../../../city/Yields';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { buildingsFor } from '../../lib/construct';
import { choose } from '../../lib/goldenAge';
import { goldenAgeRules } from '@civ-clone/base-unit-action-great-person/goldenAge';
import { greatPeopleTable } from '../../greatPeopleTable';
import { hurryRules } from '@civ-clone/base-unit-action-great-person/hurry';
import { joinRules } from '@civ-clone/base-unit-action-great-person/join';
import { ledBy } from '../../lib/lead';
import { knownBuilding } from '../../../buildings/buildingTable';
import { networkOf } from '../../../network/lib/network';
import { tradeMissionRules } from '@civ-clone/base-unit-action-great-person/trade';
import { tradeProfit } from '../../../trade/lib/routes';
import { unitEntry } from '../../../unit/unitTable';

const prefix = 'civ4-great-people';

/** What great people are for: each is used up by whatever they do. */
export const getRules = (
  game: Game
): (Action | GreatPersonHurry | GreatPersonTradeMission)[] => [
  new Action(
    `${prefix}:unit/action/construct`,
    isCurrentTile,
    hasMovesLeft,
    new Criterion((unit: Unit): boolean => buildingsFor(unit, game).length > 0),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): ConstructBuilding =>
        new ConstructBuilding(from, to, unit, buildingsFor(unit, game), game)
    )
  ),

  // A building or a wonder, but nobody is trained any sooner.
  ...hurryRules(game, {
    prefix,
    kinds: [GreatEngineer],
    production: Production,
  }),
  new GreatPersonHurry(
    `${prefix}:great-person/hurry`,
    new Effect((unit: Unit, city: City): number => {
      const build = game.cityBuilds.getByCity(city),
        item = build.building()?.item(),
        { baseHurry = 0, hurryMultiplier = 0 } = unitEntry(unit) ?? {};

      // Nor is anything that's done by next turn as it is.
      return item === undefined ||
        knownBuilding(item as never) === null ||
        build.remaining() <= reduceYield(city.yields(), Production)
        ? 0
        : baseHurry + hurryMultiplier * game.cityGrowth.getByCity(city).size();
    })
  ),

  // The more that city would make of trade with where they're from.
  ...tradeMissionRules(game, {
    prefix,
    kinds: [GreatMerchant],
    gold: Gold,
    within: true,
  }),
  new GreatPersonTradeMission(
    `${prefix}:great-person/trade-mission`,
    new Effect((unit: Unit, city: City): number => {
      const capital = networkOf(game).capitalOf(unit.player()),
        { baseTrade = 0, tradeMultiplier = 0 } = unitEntry(unit) ?? {};

      return (
        baseTrade +
        (capital === null
          ? 0
          : tradeMultiplier * tradeProfit(city, capital, game))
      );
    })
  ),

  ...goldenAgeRules(game, {
    prefix,
    excluded: greatPeopleTable
      .filter(({ entry }) => !entry.goldenAge)
      .map(({ kind }) => kind),
    choose: choose(game),
  }),

  ...joinRules(game, {
    prefix,
    kinds: greatPeopleTable.map(({ kind }) => kind),
  }),

  new Action(
    `${prefix}:unit/action/lead`,
    isCurrentTile,
    hasMovesLeft,
    new Criterion((unit: Unit): boolean => ledBy(unit, game).length > 0),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): LeadUnit =>
        new LeadUnit(from, to, unit, ledBy(unit, game), game)
    )
  ),

  new Action(
    `${prefix}:unit/action/discover`,
    isCurrentTile,
    hasMovesLeft,
    new Criterion(
      (unit: Unit): boolean => unitEntry(unit)?.baseDiscover !== undefined
    ),
    new Criterion((unit: Unit): boolean => {
      const advance = advanceFor(unit, game);

      return advance !== null && discovered(unit, advance, game) > 0;
    }),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): DiscoverAdvance => {
        const advance = advanceFor(unit, game)!;

        return new DiscoverAdvance(
          from,
          to,
          unit,
          advance,
          discovered(unit, advance, game),
          game
        );
      }
    )
  ),
];

/** Who makes a great work. */
export const artists = [GreatArtist];

export default getRules;
