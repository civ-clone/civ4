// What the shared computer players ask a game for, about settling, the land, battles and what cities build. This is ours,
//  not how the original's decide.
import { unitEntry } from '../../../unit/unitTable';
import BattleOdds from '@civ-clone/base-strategy-ai/Rules/BattleOdds';
import {
  CitySite,
  CitySiteWorth,
} from '@civ-clone/base-strategy-ai/Rules/CitySite';
import Attack from '@civ-clone/core-unit/Yields/Attack';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defence from '@civ-clone/core-unit/Yields/Defence';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import { AttackRole } from '@civ-clone/base-unit-role/Roles';
import { hasRole } from '@civ-clone/base-unit-role/roleOf';
import Attacker from '@civ-clone/base-strategy-ai/Rules/Attacker';
import Expansion from '@civ-clone/base-leader-personality/Rules/Player/Expansion';
import ExplorersWanted from '@civ-clone/base-strategy-ai/Rules/ExplorersWanted';
import { LandWork } from '../../lib/LandWork';
import Player from '@civ-clone/core-player/Player';
import { Settling } from '../../lib/Settling';
import SettlersFirst from '@civ-clone/base-strategy-ai/Rules/SettlersFirst';
import TerrainJobs from '@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs';
import { TerrainJobValue } from '@civ-clone/base-strategy-terrain-work/lib/Unit/terrainWork';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import TerrainWorkersWanted from '@civ-clone/base-strategy-ai/Rules/TerrainWorkersWanted';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitsWanted, {
  UnitOffer,
  UnitWanted,
} from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import Fortifies from '@civ-clone/base-unit-trait-fortifies/Fortifies';
import { hasTrait } from '@civ-clone/core-unit/traits';
import { GUARDS_TO_SETTLE, guardsOn } from '../../lib/guards';
import {
  isBatteryType,
  isSoldierType,
  siegeOf,
  soldiersOf,
  soldiersWanted,
  wantsEngines,
  walkableFrom,
} from '../../lib/sieges';
import UnitWorth, {
  unitWorth,
} from '@civ-clone/base-strategy-ai/Rules/UnitWorth';
import SeaWork from '../../lib/SeaWork';
import { WorkBoat, Workers } from '../../../unit/Units';
import Yield from '@civ-clone/core-yield/Yield';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { spiesWanted } from '../../lib/spies';
import { isEnvoy, missionWorth, missionsFrom } from '../../lib/missions';
import { buildingScore } from '../../lib/buildingWorth';
import { hidesNationality } from '../../../unit/lib/territory';
import {
  Internet,
  ManhattanProject,
  StrategicDefenceInitiative,
} from '../../../projects/Projects';
import { blastOf } from '../../../nuclear/lib/weapons';
import { enemiesOf } from '../../../diplomacy/lib/wars';
import { isNuclear, isOfUseIn } from '../../lib/nuclear';
import { internetScore } from '../../lib/internetWorth';
import { knownBuilding } from '../../../buildings/buildingTable';
import { oddsOf } from '../../lib/odds';

/** How keen a player with something to spend on spies is on one. */
const A_SPY = 6;

/** How keen a player with no Workers is on some, beside other units. */
const WORKERS = 8;

/** And one large enough for Settlers, with nobody to go with them. */
const ESCORT = 20;

/** And soldiers for a siege, with none yet. */
const SOLDIERS = 12;

/** The most of each kind of Missionary and Executive to have at once. */
const MOST_ENVOYS = 2;

const isEnvoyType = (UnitType: typeof Unit): boolean => {
  const entry = unitEntry(UnitType);

  return entry !== null && isEnvoy(entry);
};

/** And a nuclear weapon, once it has thought of it: one time of asking in so many. */
const NUCLEAR_WEAPONS = 12,
  THINKS_OF_THEM = 12;

/** And the project that lets everybody have them, which hardly any leader begins, and a guard against them. */
const LETTING_THEM_LOOSE = 6,
  THINKS_OF_THAT = 100,
  GUARDING_AGAINST_THEM = 6;

/** The most units out exploring at once. */
const EXPLORERS = 1;

const NO_SITE: CitySiteWorth = { worth: 0, crowded: false };

export const getRules = (
  game: Game
): (
  | BattleOdds
  | BuildPriority
  | CitySite
  | Attacker
  | Expansion
  | ExplorersWanted
  | SettlersFirst
  | TerrainJobs
  | TerrainWorkersWanted
  | TerrainWorkSite
  | UnitsWanted
  | UnitWorth
)[] => {
  const landWork = new LandWork(game),
    seaWork = new SeaWork(game),
    settling = new Settling(game),
    // How many of `UnitType` a player has or has on order.
    countOf = (player: Player, UnitType: typeof Unit): number =>
      game.units
        .getByPlayer(player)
        .filter((unit) => unit.constructor === UnitType).length +
      game.cities
        .getByPlayer(player)
        .filter(
          (city) =>
            (game.cityBuilds.getByCity(city).building()?.item() as unknown) ===
            UnitType
        ).length;

  return [
    new CitySite(
      'civ4-computer-player:player/city-site',
      new Effect(
        (player: Player, tile: Tile): CitySiteWorth =>
          settling.site(player, tile) ?? NO_SITE
      )
    ),
    // Its units have the one strength, to attack and defend with.
    new Attacker(
      'civ4-computer-player:unit/attacker',
      new Effect((UnitType: typeof Unit): boolean =>
        hasRole(UnitType, AttackRole, game.rules)
      )
    ),
    new Expansion(
      'civ4-computer-player:player/expansion/means',
      new Criterion((player: Player): boolean => !settling.roomToGrow(player)),
      new Effect((): number => 0)
    ),
    new SettlersFirst(
      'civ4-computer-player:city/settlers-first',
      new Criterion((city: City): boolean => settling.settlersFirst(city)),
      new Effect((): boolean => true)
    ),
    new TerrainWorkersWanted(
      'civ4-computer-player:player/workers-wanted',
      new Effect((player: Player): number => settling.workersWanted(player))
    ),
    // Beasts have most of those who go far.
    new ExplorersWanted(
      'civ4-computer-player:player/explorers-wanted',
      new Effect((): number => EXPLORERS)
    ),
    // Workers cost a city no people, so even one of a single person makes some. The shared computer players see to it in
    //  any larger, while there's work for them.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/workers',
      new Criterion((city: City, offers: readonly UnitOffer[]): boolean =>
        offers.some(({ unit }) => unit === Workers)
      ),
      new Criterion(
        (city: City): boolean => game.cityGrowth.getByCity(city).size() <= 1
      ),
      new Effect((city: City): UnitWanted => {
        const player = city.player();

        return {
          unit: Workers,
          need: WORKERS,
          have: countOf(player, Workers),
          wanted: settling.workersWanted(player),
        };
      })
    ),
    // Somebody for a city to send with its religion or its corporation, while there's anywhere that could do with them.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/envoys',
      new Criterion((city: City, offers: readonly UnitOffer[]): boolean =>
        offers.some(({ unit }) => isEnvoyType(unit))
      ),
      new Effect(
        (city: City, offers: readonly UnitOffer[]): UnitWanted | null => {
          const player = city.player(),
            wanted = offers
              .filter(({ unit }) => isEnvoyType(unit))
              .map(({ unit }) => {
                const entry = unitEntry(unit)!,
                  missions = missionsFrom(city.tile(), player, entry, game);

                return {
                  unit,
                  need: missionWorth(player, entry, missions, game),
                  have: countOf(player, unit),
                  wanted: Math.min(MOST_ENVOYS, missions.length),
                };
              });

          return (
            wanted
              .filter(({ have, wanted }) => have < wanted)
              .sort((one, other) => other.need - one.need)[0] ?? null
          );
        }
      )
    ),
    // A spy to spend what's been gathered against others.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/spies',
      new Criterion((_: City, offers: readonly UnitOffer[]): boolean =>
        offers.some(({ unit }) => unitEntry(unit)?.spy === true)
      ),
      new Effect((city: City, offers: readonly UnitOffer[]): UnitWanted => {
        const { unit } = offers.find(
          (offer) => unitEntry(offer.unit)?.spy === true
        )!;

        return {
          unit,
          need: A_SPY,
          have: countOf(city.player(), unit),
          wanted: spiesWanted(city.player(), game),
        };
      })
    ),
    // Strength tells by far more than its own amount in a battle, so a few who are strong are worth more than many who aren't.
    new UnitWorth(
      'civ4-computer-player:city/unit-worth',
      new Effect(
        (
          city: City,
          UnitType: typeof Unit,
          YieldType: typeof Yield,
          strength: number
        ): number => {
          const { cityAttack = 0, cityDefense = 0 } = unitEntry(UnitType) ?? {};

          return (
            (strength *
              (1 +
                ((YieldType as unknown) === Defence
                  ? cityDefense
                  : cityAttack) /
                  100)) **
            2
          );
        }
      )
    ),
    // A boat for each of its waters with something in it, and as they're used up, one at a time.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/work-boat',
      new Criterion((city: City, offers: readonly UnitOffer[]): boolean =>
        offers.some(({ unit }) => unit === WorkBoat)
      ),
      new Effect((city: City): UnitWanted => {
        const player = city.player();

        return {
          unit: WorkBoat,
          need: WORKERS,
          have: countOf(player, WorkBoat),
          wanted: Math.min(1, seaWork.sites(player).length),
        };
      })
    ),
    // Somebody to go with a city's Settlers, before it has any: the best there is for what they cost.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/escort',
      new Criterion((city: City): boolean => settling.wantsToSettle(city)),
      new Effect(
        (city: City, offers: readonly UnitOffer[]): UnitWanted | null => {
          const worth = ({ cost, unit }: UnitOffer): number =>
              unitWorth(
                game.rules,
                city,
                unit,
                Defence as unknown as typeof Yield,
                unitEntry(unit)?.combat ?? 0
              ) / cost,
            [best] = offers
              .filter(
                ({ unit }) =>
                  unitEntry(unit)?.domain === 'Land' &&
                  hasTrait(unit, Fortifies, game.rules)
              )
              .sort((a, b) => worth(b) - worth(a));

          return best === undefined
            ? null
            : {
                unit: best.unit,
                need: ESCORT,
                have: guardsOn(city.tile(), city.player(), game).length,
                wanted: GUARDS_TO_SETTLE,
              };
        }
      )
    ),
    // Soldiers for the siege it's about, or getting ready for, from every city they could walk there from.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/soldiers',
      new Criterion((city: City): boolean => {
        const siege = siegeOf(city.player(), game);

        return (
          siege !== null &&
          walkableFrom(siege.camp.tile(), city.player(), game).has(city.tile())
        );
      }),
      new Effect(
        (city: City, offers: readonly UnitOffer[]): UnitWanted | null => {
          const worth = ({ cost, unit }: UnitOffer): number =>
              unitWorth(
                game.rules,
                city,
                unit,
                Attack as unknown as typeof Yield,
                unitEntry(unit)?.combat ?? 0
              ) / cost,
            soldiers = offers
              .filter(({ unit }) => isSoldierType(unit))
              .sort((a, b) => worth(b) - worth(a)),
            // Worth less in a fight than others for what they cost, but it's they who get the others past walls.
            engine = wantsEngines(city.player(), game)
              ? soldiers.find(({ unit }) => isBatteryType(unit))
              : undefined,
            // And only so many, as they finish nobody off.
            best = engine ?? soldiers.find(({ unit }) => !isBatteryType(unit));

          return best === undefined
            ? null
            : {
                unit: best.unit,
                need: SOLDIERS,
                have: soldiersOf(city.player(), game),
                wanted: soldiersWanted(city.player(), game),
              };
        }
      )
    ),
    // As many as two for each of its cities, or of everybody else's if they've fewer, and one more: the fewer it has, the
    //  likelier. It's for when there's no war to make other things for.
    new UnitsWanted(
      'civ4-computer-player:city/units-wanted/nuclear-weapons',
      new Criterion((city: City, offers: readonly UnitOffer[]): boolean =>
        offers.some(({ unit }) => isNuclear(unit))
      ),
      new Criterion(
        (city: City): boolean =>
          game.rng() * THINKS_OF_THEM < 1 &&
          siegeOf(city.player(), game) === null &&
          enemiesOf(city.player(), game).length === 0
      ),
      new Effect(
        (city: City, offers: readonly UnitOffer[]): UnitWanted | null => {
          const player = city.player(),
            [best] = offers
              .filter(
                ({ unit }) => isNuclear(unit) && isOfUseIn(city, unit, game)
              )
              .sort((a, b) => a.cost - b.cost),
            ours = game.cities.getByPlayer(player).length,
            wanted = 1 + 2 * Math.min(ours, game.cities.length - ours),
            have =
              game.units
                .getByPlayer(player)
                .filter((unit) => blastOf(unit) !== null).length +
              game.cities
                .getByPlayer(player)
                .filter((other) =>
                  isNuclear(game.cityBuilds.getByCity(other).building()?.item())
                ).length;

          return best === undefined ||
            game.rng() * 100 >= 90 - (80 * have) / wanted
            ? null
            : { unit: best.unit, need: NUCLEAR_WEAPONS, have, wanted };
        }
      )
    ),
    new TerrainJobs(
      'civ4-computer-player:tile/terrain-jobs',
      new Effect((tile: Tile, player: Player): TerrainJobValue[] =>
        landWork.jobs(tile, player)
      )
    ),
    new TerrainWorkSite(
      'civ4-computer-player:tile/terrain-work-site',
      new Effect((tile: Tile, player: Player, job: string): boolean =>
        landWork.allows(tile, player, job)
      )
    ),
    new BattleOdds(
      'civ4-computer-player:unit/battle-odds/at-peace',
      new High(),
      // A Privateer could, with nobody the wiser, but the shared computer players don't weigh whom they'd wrong.
      new Criterion(
        (attacker: Unit, defender: Unit): boolean =>
          hidesNationality(attacker) &&
          !areEnemies(attacker.player(), defender.player(), game)
      ),
      new Effect((): number => 0)
    ),
    new BattleOdds(
      'civ4-computer-player:unit/battle-odds/rounds',
      new Effect(
        (
          attacker: Unit,
          defender: Unit,
          attack: Attack,
          defence: Defence
        ): number =>
          oddsOf(attacker, defender, attack.value(), defence.value(), game)
      )
    ),
    new BuildPriority(
      'civ4-computer-player:city/build-priority',
      new Criterion(
        (cityBuild: CityBuild, item: unknown): boolean =>
          Object.prototype.isPrototypeOf.call(
            CityImprovement,
            item as object
          ) && knownBuilding(item as typeof CityImprovement) !== null
      ),
      new Effect(
        (cityBuild: CityBuild, item: unknown, yields: Yield[]): number =>
          buildingScore(
            cityBuild.city(),
            knownBuilding(item as typeof CityImprovement)!,
            yields,
            game
          )
      )
    ),
    new BuildPriority(
      'civ4-computer-player:city/build-priority/internet',
      new Criterion(
        (cityBuild: CityBuild, item: unknown): boolean => item === Internet
      ),
      new Effect((cityBuild: CityBuild): number =>
        internetScore(cityBuild.city().player(), game)
      )
    ),
    new BuildPriority(
      'civ4-computer-player:city/build-priority/manhattan-project',
      new Criterion(
        (cityBuild: CityBuild, item: unknown): boolean =>
          item === ManhattanProject
      ),
      new Effect((): number =>
        game.rng() * THINKS_OF_THAT < 1 ? LETTING_THEM_LOOSE : -1
      )
    ),
    new BuildPriority(
      'civ4-computer-player:city/build-priority/strategic-defence',
      new Criterion(
        (cityBuild: CityBuild, item: unknown): boolean =>
          item === StrategicDefenceInitiative
      ),
      new Effect((): number => GUARDING_AGAINST_THEM)
    ),
  ];
};

export default getRules;
