import { EspionageEntry, espionage } from '../../tables/espionage';
import { canAfford, priceAt } from './cost';
import { civicsOf } from '../../civics/lib/civics';
import { foundedAs, stateReligionOf } from '../../religion/lib/religions';
import { advanceOf } from '../../science/advanceTable';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../city/Yields';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Player from '@civ-clone/core-player/Player';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { buildingsIn } from '../../buildings/lib/buildings';
import { cityTempers } from '../../culture/CityTemper';
import { cultureInCities } from '../../culture/CultureInCity';
import { cultureOf, unrestIn } from '../../culture/lib/cityCulture';
import { dossiers } from '../Dossier';
import { civicsToAdopt, forceCivic } from '../../civics/lib/revolution';
import { forceReligion } from '../../religion/lib/convert';
import { isWatchingFor } from './points';
import {
  knownImprovement,
  knownRoute,
} from '../../improvements/improvementTable';
import { redraw } from '../../culture/lib/redraw';
import { religionCalled } from '../../religion/religionTable';
import { religionsToAdopt } from '../../religion/lib/convert';
import { researchCost } from '../../science/lib/cost';
import { sabotages } from '../CitySabotage';
import { sendHome } from '../../culture/lib/sendHome';
import { settle } from '../../happiness/lib/settle';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** Where a mission would be carried out, and by whom against whom. */
export interface MissionSite {
  city: City | null;
  game: Game;
  on: Player;
  player: Player;
  tile: Tile;
}

/** A mission `player` could have a spy carry out, and what it costs: with a `target` where there's more than one thing to do it to. */
export interface MissionOffer {
  cost: number;
  mission: string;
  target: string | null;
}

interface Mission {
  entry: EspionageEntry;
  /** What it could be done to there, and what each costs by itself: nothing, where there's only the one thing. */
  offers(site: MissionSite): [target: string | null, base: number][];
  carryOut(site: MissionSite, target: string | null): void;
}

/** What there is of `percent` more than `amount`: what it costs to undo what somebody has made. */
const timesOver = (amount: number, percent: number): number =>
    Math.floor((amount * (100 + percent)) / 100),
  entryOf = (key: string): EspionageEntry =>
    espionage.find((entry) => entry.key === key)!,
  populationOf = (player: Player, game: Game): number =>
    game.cities
      .getByPlayer(player)
      .reduce(
        (total, city) => total + game.cityGrowth.getByCity(city).size(),
        0
      );

/** What there is on `tile` to destroy: what's been built there, before its roads. */
const builtOn = (tile: Tile, game: Game): TileImprovement | null => {
  const there = game.tileImprovements.getByTile(tile);

  return (
    there.find((improvement) => knownImprovement(improvement) !== null) ??
    there.find((improvement) => knownRoute(improvement) !== null) ??
    null
  );
};

/** The gold `city` has of its player's: as much as it has of their people. */
const goldIn = ({ city, game, on }: MissionSite, percent: number): number =>
  Math.floor(
    (Math.floor(
      (Math.max(0, game.playerTreasuries.getByPlayerAndType(on, Gold).value()) *
        percent) /
        100
    ) *
      game.cityGrowth.getByCity(city!).size()) /
      Math.max(1, populationOf(on, game))
  );

/** How much culture a mission adds of its player's in `city`. */
const cultureFor = ({ city, game }: MissionSite, percent: number): number =>
  Math.max(
    1,
    Math.floor(
      ([
        city!.player(),
        ...game
          .extension(cultureInCities)
          .getByCity(city!)
          .map((entry) => entry.player())
          .filter((player) => player !== city!.player()),
      ].reduce((total, player) => total + cultureOf(city!, game, player), 0) *
        percent) /
        100
    )
  );

const mission = (
  key: string,
  offers: (
    site: MissionSite,
    entry: EspionageEntry
  ) => [string | null, number][],
  carryOut: (
    site: MissionSite,
    target: string | null,
    entry: EspionageEntry
  ) => void
): Mission => {
  const entry = entryOf(key);

  return {
    entry,
    offers: (site) =>
      entry.targetsCity && site.city === null ? [] : offers(site, entry),
    carryOut: (site, target) => carryOut(site, target, entry),
  };
};

const once = (isPossible: boolean, base = 0): [null, number][] =>
  isPossible ? [[null, base]] : [];

/** What spies can do, but for what their player learns of somebody without any (`lib/known`). */
export const missions: Mission[] = [
  mission(
    'DestroyImprovement',
    ({ city, game, tile }, { cost }) =>
      once(city === null && builtOn(tile, game) !== null, cost),
    ({ game, tile }) => {
      const improvement = builtOn(tile, game)!;

      game.rules.process(
        knownRoute(improvement) === null ? Pillaged : Removed,
        tile,
        improvement
      );
    }
  ),
  mission(
    'DestroyBuilding',
    ({ city, game }, { cost = 0, destroyBuildingCostFactor }) =>
      buildingsIn(city!, game)
        .filter(({ entry, limit }) => limit === null && (entry.cost ?? 0) > 0)
        .map(({ building, entry }) => [
          building.name,
          cost + timesOver(entry.cost!, destroyBuildingCostFactor!),
        ]),
    ({ city, game }, target) => {
      game.cityImprovements
        .getByCity(city!)
        .find((building) => typeNameOf(building.sourceClass()) === target)
        ?.destroy();
      settle(city!, game);
    }
  ),
  mission(
    'DestroyProduction',
    ({ city, game }, { cost = 0, destroyProductionCostFactor }) => {
      const made = Math.floor(
        game.cityBuilds.getByCity(city!)?.progress().value() ?? 0
      );

      // The original lets somebody pay for nothing.
      return once(
        made > 0,
        cost + timesOver(made, destroyProductionCostFactor!)
      );
    },
    ({ city, game }) => game.cityBuilds.getByCity(city!).progress().set(0)
  ),
  mission(
    'StealTreasury',
    (site, { cost, stealTreasuryTypes }) => {
      const gold = goldIn(site, stealTreasuryTypes!);

      return once(gold > 0, Math.floor((cost! * gold) / 100));
    },
    (site, _, { stealTreasuryTypes }) => {
      const gold = goldIn(site, stealTreasuryTypes!),
        purse = (player: Player) =>
          site.game.playerTreasuries.getByPlayerAndType(player, Gold);

      purse(site.on).subtract(gold);
      purse(site.player).add(gold);
    }
  ),
  mission(
    'CityInsertCulture',
    (
      site,
      { cost = 0, cityInsertCultureAmountFactor, cityInsertCultureCostFactor }
    ) =>
      once(
        cultureOf(site.city!, site.game, site.player) > 0,
        cost +
          Math.floor(
            (cityInsertCultureCostFactor! *
              cultureFor(site, cityInsertCultureAmountFactor!)) /
              100
          )
      ),
    (site, _, { cityInsertCultureAmountFactor }) => {
      const { city, game, player } = site,
        theirs = game.extension(cultureInCities).forPlayer(city!, player);

      theirs.setCulture(
        theirs.culture() + cultureFor(site, cityInsertCultureAmountFactor!)
      );
      redraw(game);
      // Somebody may be on land that isn't theirs to be on now.
      sendHome(game);
    }
  ),
  mission(
    'CityPoisonWater',
    ({ city, game }, { cost }) =>
      once(
        (game.extension(sabotages).getByCity(city!)?.poisoned() ?? 0) === 0,
        cost
      ),
    ({ city, game }, _, { cityPoisonWaterCounter }) => {
      game.extension(sabotages).forCity(city!).poison(cityPoisonWaterCounter!);
      settle(city!, game);
    }
  ),
  mission(
    'CityUnhappiness',
    ({ city, game }, { cost }) =>
      once(
        (game.extension(sabotages).getByCity(city!)?.stirred() ?? 0) === 0,
        cost
      ),
    ({ city, game }, _, { cityUnhappinessCounter }) => {
      game.extension(sabotages).forCity(city!).stir(cityUnhappinessCounter!);
      settle(city!, game);
    }
  ),
  mission(
    'CityRevolt',
    ({ city, game }, { cost }) => once(unrestIn(city!, game) === 0, cost),
    ({ city, game }, _, { cityRevoltCounter }) => {
      // Theirs passes a turn of it as it begins their next: this is for that one.
      game.extension(cityTempers).forCity(city!).setUnrest(cityRevoltCounter!);
      settle(city!, game);
    }
  ),
  mission(
    'BuyTech',
    ({ game, on, player }, { cost = 0, buyTechCostFactor }) => {
      const research = game.playerResearch.getByPlayer(player),
        theirs = game.playerResearch.getByPlayer(on);

      return (
        research
          .available()
          // There's nothing of theirs to take in one that may be learnt over and over.
          .filter((advance) => !advance.repeatable && theirs.completed(advance))
          .map((advance) => [
            advance.name,
            cost +
              timesOver(
                researchCost(advance, research, game),
                buyTechCostFactor!
              ),
          ])
      );
    },
    ({ game, player }, target) =>
      game.playerResearch.getByPlayer(player).addAdvance(advanceOf(target!)!)
  ),
  mission(
    'SwitchCivic',
    ({ game, on, player }, { cost = 0, switchCivicCostFactor }) => {
      // Nobody in Anarchy, or who has just changed theirs, can be made to again.
      const offered = civicsToAdopt(on, game);

      return civicsOf(player, game)
        .filter((civic) => offered.includes(civic))
        .map(({ key }) => [
          key,
          cost + Math.floor(switchCivicCostFactor! / 100),
        ]);
    },
    ({ game, on }, target) => forceCivic(on, target!, game)
  ),
  mission(
    'SwitchReligion',
    ({ game, on, player }, { cost = 0, switchReligionCostFactor }) => {
      const ours = stateReligionOf(player, game);

      return ours !== null &&
        stateReligionOf(on, game) !== ours &&
        religionsToAdopt(on, game).includes(foundedAs(ours, game))
        ? [[ours.entry.key, cost + Math.floor(switchReligionCostFactor! / 100)]]
        : [];
    },
    ({ game, on }, target) =>
      forceReligion(on, foundedAs(religionCalled(target!), game)!, game)
  ),
  mission(
    'Counterespionage',
    ({ game, on, player }, { cost }) =>
      once(!isWatchingFor(player, on, game), cost),
    ({ game, on, player }, _, { counterespionageNumTurns }) =>
      game
        .extension(dossiers)
        .open(player, on)
        .watch(game.turn.value() + counterespionageNumTurns!)
  ),
];

export const missionCalled = (key: string): Mission | null =>
  missions.find(({ entry }) => entry.key === key) ?? null;

/** What `spy` could do where it is against `on`, whose land it's on, with what's been gathered: all there is, or only what can be paid for. */
export const missionsFor = (
  spy: Unit,
  on: Player,
  game: Game,
  onlyAffordable: boolean = true
): MissionOffer[] => {
  const tile = spy.tile(),
    player = spy.player(),
    site = { city: game.cities.getByTile(tile), game, on, player, tile };

  return missions.flatMap(({ entry, offers }) => {
    const bases = offers(site);

    if (bases.length === 0) {
      return [];
    }

    const price = priceAt(entry, player, on, tile, spy, game);

    return bases
      .map(([target, base]) => ({
        cost: price(base),
        mission: entry.key,
        target,
      }))
      .filter(
        ({ cost }) => !onlyAffordable || canAfford(player, on, cost, game)
      );
  });
};

export default missions;
